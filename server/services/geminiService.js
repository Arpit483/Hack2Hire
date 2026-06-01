"use strict";

const { GoogleGenerativeAI } = require("@google/generative-ai");
const logger = require("../utils/logger");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

/**
 * Strip markdown code fences and optional language identifiers from a string
 * so that the remaining content can be passed to JSON.parse safely.
 *
 * @param {string} raw
 * @returns {string}
 */
function stripMarkdown(raw) {
  return raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

/**
 * Call Gemini with a prompt and return a parsed JSON object.
 * Retries once with an explicit "raw JSON only" directive if the first
 * response cannot be parsed.
 *
 * @param {string} prompt
 * @returns {Promise<Object>}
 */
async function callGemini(prompt) {
  let raw;

  try {
    const result = await model.generateContent(prompt);
    raw = result.response.text();
  } catch (apiErr) {
    logger.error("Gemini API call failed", { error: apiErr.message });
    throw apiErr;
  }

  try {
    return JSON.parse(stripMarkdown(raw));
  } catch (_firstErr) {
    logger.warn("First JSON parse failed, retrying Gemini with strict prompt");

    const retryPrompt =
      prompt +
      "\n\nReturn ONLY raw JSON, no markdown, no backticks, no explanation.";

    try {
      const retryResult = await model.generateContent(retryPrompt);
      const retryRaw = retryResult.response.text();
      return JSON.parse(stripMarkdown(retryRaw));
    } catch (retryErr) {
      logger.error("Retry JSON parse also failed", {
        error: retryErr.message,
        raw,
      });
      throw new Error(
        `Gemini returned non-parseable JSON: ${retryErr.message}`,
      );
    }
  }
}

/**
 * Analyze the candidate's resume against the job description and produce
 * a question bank tailored to both documents.
 *
 * @param {string} resume_text
 * @param {string} jd_text
 * @returns {Promise<{ extracted_profile: Object, question_bank: Object }>}
 */
async function analyzeResumeAndGenerateQuestions(resume_text, jd_text) {
  const prompt = `You are an expert technical recruiter and interview question designer.

Resume Text:
"""${resume_text}"""

Job Description:
"""${jd_text}"""

Analyze the resume against the JD and return ONLY a raw JSON object (no markdown, no backticks, no explanation) with this exact structure:
{
  "extracted_profile": {
    "name": "candidate name or 'Candidate'",
    "skills": ["skill1", "skill2"],
    "experience_years": 0,
    "key_projects": ["project1", "project2"],
    "education": "degree and institution",
    "role_relevance_score": 7,
    "summary": "2 sentence professional summary"
  },
  "jd_match": {
    "match_percentage": 75,
    "matched_skills": ["skill1"],
    "missing_skills": ["skill3"],
    "experience_gap": "gap description",
    "recommendation": "Strong match|Moderate match|Weak match"
  },
  "question_bank": {
    "easy": [
      { "id": "e1", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 60 },
      { "id": "e2", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 60 },
      { "id": "e3", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 60 },
      { "id": "e4", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 60 },
      { "id": "e5", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 60 }
    ],
    "medium": [
      { "id": "m1", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 90 },
      { "id": "m2", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 90 },
      { "id": "m3", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 90 },
      { "id": "m4", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 90 },
      { "id": "m5", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 90 }
    ],
    "hard": [
      { "id": "h1", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 120 },
      { "id": "h2", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 120 },
      { "id": "h3", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 120 },
      { "id": "h4", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 120 },
      { "id": "h5", "question": "...", "topic": "...", "type": "technical|conceptual|behavioral|scenario", "time_limit": 120 }
    ]
  }
}

Rules:
- Questions must be specific to the candidate's resume and the JD
- Mix types: 40% technical, 20% conceptual, 20% behavioral, 20% scenario
- Easy: foundational knowledge, definitions, simple explanations
- Medium: application of knowledge, problem-solving, situational
- Hard: deep expertise, architecture decisions, complex scenarios, tradeoffs`;

  return callGemini(prompt);
}

/**
 * Score a single candidate answer using the strict interviewer persona.
 *
 * @param {string}  question
 * @param {string}  difficulty
 * @param {string}  type
 * @param {number}  time_limit
 * @param {number}  time_taken
 * @param {boolean} timed_out
 * @param {string}  answer
 * @returns {Promise<{ accuracy: number, clarity: number, depth: number, relevance: number, brief_feedback: string }>}
 */
async function scoreAnswer(
  question,
  difficulty,
  type,
  time_limit,
  time_taken,
  timed_out,
  answer,
) {
  // Short-circuit for empty / timed-out answers — avoid a round-trip
  if (timed_out || !answer || answer.trim() === "") {
    return {
      accuracy: 0,
      clarity: 0,
      depth: 0,
      relevance: 0,
      brief_feedback: "No answer provided",
    };
  }

  const prompt = `You are a strict, objective technical interviewer evaluating a candidate response.

Question: ${question}
Difficulty: ${difficulty}
Question Type: ${type}
Time Limit: ${time_limit} seconds
Time Taken: ${time_taken} seconds
Timed Out: ${timed_out}

Candidate's Answer:
"""${answer}"""

Score this answer and return ONLY a raw JSON object (no markdown, no backticks):
{
  "accuracy": 0,
  "clarity": 0,
  "depth": 0,
  "relevance": 0,
  "brief_feedback": "one sentence of specific, actionable feedback"
}

Scoring rules:
- accuracy: factual correctness and technical precision
- clarity: how well-structured and understandable the response is
- depth: level of detail, examples given, reasoning shown
- relevance: how directly it answers the question asked
- If answer is blank or timed out: return all zeros and feedback "No answer provided"
- Be strict: vague, generic, or memorized answers should score 3-5
- Only expert-level, specific, well-reasoned answers deserve 8-10`;

  try {
    return await callGemini(prompt);
  } catch (err) {
    logger.error("scoreAnswer Gemini call failed, using fallback", {
      error: err.message,
    });
    return {
      accuracy: 5,
      clarity: 5,
      depth: 5,
      relevance: 5,
      brief_feedback: "Scoring temporarily unavailable",
    };
  }
}

/**
 * Generate a comprehensive post-interview report for the hiring manager.
 *
 * @param {Object}   extracted_profile
 * @param {string}   jd_text
 * @param {Object[]} history
 * @param {number}   readiness_score
 * @param {string}   category
 * @param {string}   status
 * @returns {Promise<Object>}
 */
async function generateFinalReport(
  extracted_profile,
  jd_text,
  history,
  readiness_score,
  category,
  status,
) {
  const prompt = `You are a senior hiring manager generating a comprehensive post-interview report.

Candidate Profile:
${JSON.stringify(extracted_profile)}

Job Description:
"""${jd_text}"""

Interview History (questions + scored answers):
${JSON.stringify(history)}

Final Readiness Score: ${readiness_score} / 100
Readiness Category: ${category}
Interview Status: ${status}

Generate a detailed interview report and return ONLY a raw JSON object (no markdown, no backticks):
{
  "hiring_verdict": "2-3 sentence verdict on hiring readiness for this specific JD",
  "skill_breakdown": [
    { "skill": "skill name", "score": 75, "level": "Expert|Proficient|Familiar|Beginner" }
  ],
  "strengths": ["specific strength observed"],
  "weaknesses": ["specific gap or weakness"],
  "actionable_feedback": [
    { "area": "topic", "action": "specific thing to study or practice", "priority": "High|Medium|Low" }
  ],
  "performance_trend": "Improving|Declining|Consistent|Inconsistent",
  "topic_scores": [
    { "topic": "topic name", "avg_score": 7.5 }
  ]
}`;

  return callGemini(prompt);
}

/**
 * Generate a follow-up question based on the candidate's previous answer.
 * @param {string} question
 * @param {string} answer
 * @returns {Promise<{ question: string, topic: string, type: string }>}
 */
async function generateFollowUp(question, answer) {
  const prompt = \`You are a technical interviewer. The candidate just answered the following question.

Original Question: \${question}
Candidate's Answer: """\${answer}"""

Generate a follow-up question to dig deeper into their answer, clarify a point, or ask for a specific example.
Return ONLY a raw JSON object (no markdown, no backticks, no explanation):
{
  "question": "follow-up question text",
  "topic": "topic name",
  "type": "technical|conceptual|behavioral|scenario"
}\`;
  
  return callGemini(prompt);
}

module.exports = {
  analyzeResumeAndGenerateQuestions,
  scoreAnswer,
  generateFinalReport,
  generateFollowUp,
};

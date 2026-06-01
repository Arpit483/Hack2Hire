"use strict";

const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");

const sessionStore = require("../services/sessionStore");
const geminiService = require("../services/geminiService");
const pdfService = require("../services/pdfService");
const scorer = require("../services/scorer");
const validateSession = require("../middleware/validateSession");
const upload = require("../middleware/upload");
const logger = require("../utils/logger");
const emailService = require("../services/emailService");

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Pick the next unanswered question from the given difficulty pool.
 * Returns the question object or null if the pool is exhausted.
 *
 * @param {Object}   question_bank   - { easy, medium, hard }
 * @param {string[]} questions_asked - Array of question IDs already used.
 * @param {string}   difficulty      - "easy" | "medium" | "hard"
 * @returns {Object|null}
 */
function pickQuestion(question_bank, questions_asked, difficulty) {
  const pool = question_bank[difficulty] || [];
  return pool.find((q) => !questions_asked.includes(q.id)) || null;
}

/**
 * Find the next available question, falling back through difficulties.
 * Order of fallback: requested → medium → easy → hard (try everything).
 *
 * @param {Object}   question_bank
 * @param {string[]} questions_asked
 * @param {string}   preferred_difficulty
 * @returns {{ question: Object, difficulty: string }|null}
 */
function getNextQuestion(question_bank, questions_asked, preferred_difficulty) {
  const tryOrder = [preferred_difficulty, "medium", "easy", "hard"].filter(
    (v, i, arr) => arr.indexOf(v) === i,
  ); // deduplicate while preserving order

  for (const diff of tryOrder) {
    const q = pickQuestion(question_bank, questions_asked, diff);
    if (q) return { question: q, difficulty: diff };
  }
  return null;
}

// ---------------------------------------------------------------------------
// POST /api/session/start
// ---------------------------------------------------------------------------

router.post("/start", upload.single("resume"), async (req, res, next) => {
  try {
    const jd_text = (req.body.jd || "").trim();

    if (!jd_text) {
      return res
        .status(400)
        .json({ error: "Job description (jd) is required." });
    }

    // --- Extract resume text ---
    let resume_text = "";

    if (req.file) {
      try {
        resume_text = await pdfService.extractTextFromPDF(req.file.buffer);
      } catch (pdfErr) {
        logger.warn("PDF parse failed, falling back to resume_text field", {
          error: pdfErr.message,
        });
        resume_text = (req.body.resume_text || "").trim();
      }
    } else {
      resume_text = (req.body.resume_text || "").trim();
    }

    if (!resume_text) {
      return res.status(400).json({
        error:
          "Resume content is required. Upload a PDF or provide resume_text.",
      });
    }

    // --- Analyse & generate questions via Gemini ---
    const { extracted_profile, jd_match, question_bank } =
      await geminiService.analyzeResumeAndGenerateQuestions(
        resume_text,
        jd_text,
      );

    // --- Create session ---
    const session_id = uuidv4();
    const session = await sessionStore.createSession({
      session_id,
      status: "BRIEFING",
      resume_text,
      jd_text,
      extracted_profile,
      jd_match,
      question_bank,
      current_difficulty: "easy",
      questions_asked: [],
      history: [],
      violations: [],
      follow_up_used: false,
      consecutive_weak: 0,
      total_questions: 10,
      current_index: 0,
      started_at: null,
      ended_at: null,
    });

    logger.info("Session created", { session_id });

    return res.status(201).json({
      session_id: session.session_id,
      extracted_profile: session.extracted_profile,
      jd_match: session.jd_match,
      total_questions: session.total_questions,
    });
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// POST /api/session/begin
// ---------------------------------------------------------------------------

router.post("/begin", validateSession, async (req, res, next) => {
  try {
    const session = req.session;

    if (session.status === "IN_PROGRESS") {
      return res
        .status(400)
        .json({ error: "Interview is already in progress." });
    }

    if (session.status !== "BRIEFING") {
      return res.status(400).json({
        error: `Cannot begin a session with status "${session.status}".`,
      });
    }

    // Pick the first easy question
    const firstQuestion = pickQuestion(session.question_bank, [], "easy");

    if (!firstQuestion) {
      return res
        .status(500)
        .json({ error: "Question bank is empty. Please restart the session." });
    }

    const updated = await sessionStore.updateSession(session.session_id, {
      status: "IN_PROGRESS",
      started_at: Date.now(),
      current_difficulty: "easy",
      questions_asked: [firstQuestion.id],
    });

    logger.info("Interview begun", { session_id: session.session_id });

    return res.status(200).json({
      question: firstQuestion.question,
      question_id: firstQuestion.id,
      topic: firstQuestion.topic,
      type: firstQuestion.type,
      difficulty: "easy",
      time_limit: firstQuestion.time_limit,
      question_number: 1,
      total: updated.total_questions,
    });
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// POST /api/session/answer
// ---------------------------------------------------------------------------

router.post("/answer", validateSession, async (req, res, next) => {
  try {
    const session = req.session;
    const { answer = "", time_taken = 0, timed_out = false, skipped = false, violations = [] } = req.body;

    if (session.status !== "IN_PROGRESS") {
      return res.status(400).json({
        error: `Cannot submit an answer for a session with status "${session.status}".`,
      });
    }

    if (session.questions_asked.length === 0) {
      return res.status(400).json({
        error: "No question is currently active. Call /begin first.",
      });
    }

    const new_violations = [...(session.violations || []), ...violations];

    // Identify the current question (last in questions_asked)
    const currentQuestionId =
      session.questions_asked[session.questions_asked.length - 1];
    const currentDifficulty = session.current_difficulty;

    const allQuestions = [
      ...session.question_bank.easy,
      ...session.question_bank.medium,
      ...session.question_bank.hard,
    ];
    const currentQuestion = allQuestions.find(
      (q) => q.id === currentQuestionId,
    );

    if (!currentQuestion) {
      return res
        .status(500)
        .json({ error: "Current question not found in question bank." });
    }

    // --- Score the answer ---
    let rawScores, scores, time_efficiency, weighted_score, brief_feedback;

    if (skipped) {
      const skipResult = scorer.handleSkippedAnswer();
      scores = skipResult.scores;
      time_efficiency = skipResult.time_efficiency;
      weighted_score = skipResult.weighted_score;
      brief_feedback = skipResult.brief_feedback;
    } else {
      rawScores = await geminiService.scoreAnswer(
        currentQuestion.question,
        currentDifficulty,
        currentQuestion.type,
        currentQuestion.time_limit,
        Number(time_taken),
        Boolean(timed_out),
        answer,
      );

      scores = timed_out
        ? { accuracy: 0, clarity: 0, depth: 0, relevance: 0 }
        : {
            accuracy: rawScores.accuracy || 0,
            clarity: rawScores.clarity || 0,
            depth: rawScores.depth || 0,
            relevance: rawScores.relevance || 0,
          };

      time_efficiency = scorer.calculateTimeEfficiency(
        Number(time_taken),
        currentQuestion.time_limit,
        Boolean(timed_out),
      );

      weighted_score = scorer.calculateWeightedScore(
        scores,
        time_efficiency,
        Boolean(timed_out),
      );
      brief_feedback = rawScores.brief_feedback || "";
    }

    // --- Build history item ---
    const historyItem = {
      question_id: currentQuestion.id,
      question: currentQuestion.question,
      topic: currentQuestion.topic,
      type: currentQuestion.type,
      difficulty: currentDifficulty,
      answer,
      time_taken: Number(time_taken),
      time_limit: currentQuestion.time_limit,
      timed_out: Boolean(timed_out),
      skipped: Boolean(skipped),
      scores: { ...scores, time_efficiency },
      weighted_score,
      brief_feedback,
    };

    // --- Update session state ---
    const new_consecutive_weak = scorer.updateConsecutiveWeak(
      session.consecutive_weak,
      weighted_score,
    );

    const new_history = [...session.history, historyItem];

    let nextDifficulty = scorer.getNextDifficulty(
      currentDifficulty,
      weighted_score,
    );
    let nextResult = null;
    let is_follow_up_generated = false;

    // --- AI Follow-Up Logic ---
    if (
      !skipped &&
      weighted_score >= 4.0 &&
      weighted_score < 7.0 &&
      !session.follow_up_used &&
      !currentQuestion.is_follow_up
    ) {
      try {
        const followUp = await geminiService.generateFollowUp(
          currentQuestion.question,
          answer
        );
        
        const followUpQuestion = {
          id: \`fup_\${Date.now()}\`,
          question: followUp.question,
          topic: followUp.topic,
          type: followUp.type,
          time_limit: 60,
          is_follow_up: true,
        };
        
        nextResult = { question: followUpQuestion, difficulty: currentDifficulty };
        is_follow_up_generated = true;
      } catch (err) {
        logger.warn("Failed to generate follow-up question", { error: err.message });
      }
    }

    const new_index = currentQuestion.is_follow_up ? session.current_index : session.current_index + 1;
    const new_follow_up_used = is_follow_up_generated ? true : false; // Reset to false if not generating a follow-up right now


    // --- Check termination ---
    const earlyTerminate = scorer.shouldTerminateEarly(
      new_consecutive_weak,
      new_index,
    );

    const interviewEnded =
      earlyTerminate || new_index >= session.total_questions;

    if (interviewEnded) {
      const newStatus = earlyTerminate ? "TERMINATED_EARLY" : "COMPLETED";

      await sessionStore.updateSession(session.session_id, {
        status: newStatus,
        history: new_history,
        consecutive_weak: new_consecutive_weak,
        current_index: new_index,
        ended_at: Date.now(),
        current_difficulty: nextDifficulty,
        violations: new_violations,
        follow_up_used: new_follow_up_used
      });

      const reason = earlyTerminate
        ? "Interview terminated early due to consistently weak performance."
        : "All questions have been answered.";

      logger.info("Interview ended", {
        session_id: session.session_id,
        status: newStatus,
        reason,
      });

      return res.status(200).json({
        scored: historyItem,
        interview_ended: true,
        status: newStatus,
        reason,
      });
    }

    if (!nextResult) {
      nextResult = getNextQuestion(
        session.question_bank,
        [...session.questions_asked],
        nextDifficulty,
      );
    }

    if (!nextResult) {
      // Exhausted all questions unexpectedly — end gracefully
      await sessionStore.updateSession(session.session_id, {
        status: "COMPLETED",
        history: new_history,
        consecutive_weak: new_consecutive_weak,
        current_index: new_index,
        ended_at: Date.now(),
        current_difficulty: nextDifficulty,
        violations: new_violations,
        follow_up_used: new_follow_up_used
      });

      return res.status(200).json({
        scored: historyItem,
        interview_ended: true,
        status: "COMPLETED",
        reason: "All available questions have been exhausted.",
      });
    }

    const { question: nextQuestion, difficulty: resolvedDifficulty } =
      nextResult;

    let updated_question_bank = session.question_bank;
    if (is_follow_up_generated) {
      updated_question_bank[resolvedDifficulty].push(nextQuestion);
    }

    await sessionStore.updateSession(session.session_id, {
      history: new_history,
      consecutive_weak: new_consecutive_weak,
      current_index: new_index,
      current_difficulty: resolvedDifficulty,
      questions_asked: [...session.questions_asked, nextQuestion.id],
      violations: new_violations,
      follow_up_used: new_follow_up_used,
      question_bank: updated_question_bank
    });

    logger.info("Answer recorded, next question dispatched", {
      session_id: session.session_id,
      question_number: new_index + 1,
      difficulty: resolvedDifficulty,
    });

    return res.status(200).json({
      scored: historyItem,
      next_question: {
        question_id: nextQuestion.id,
        question: nextQuestion.question,
        topic: nextQuestion.topic,
        type: nextQuestion.type,
      },
      difficulty: resolvedDifficulty,
      time_limit: nextQuestion.time_limit,
      question_number: new_index + 1,
      total: session.total_questions,
      interview_ended: false,
    });
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// POST /api/session/report
// ---------------------------------------------------------------------------

router.post("/report", validateSession, async (req, res, next) => {
  try {
    const session = req.session;

    const allowedStatuses = ["COMPLETED", "TERMINATED_EARLY"];
    if (!allowedStatuses.includes(session.status)) {
      return res.status(400).json({
        error: `Report can only be generated for completed interviews. Current status: "${session.status}".`,
      });
    }

    const terminated_early = session.status === "TERMINATED_EARLY";
    const role_relevance_score =
      session.extracted_profile?.role_relevance_score ?? 5;

    const skip_count = session.history.filter(h => h.skipped).length;
    const { readiness_score, category, integrity_score } = scorer.calculateFinalScore(
      session.history,
      role_relevance_score,
      terminated_early,
      session.violations || [],
      skip_count
    );

    const reportData = await geminiService.generateFinalReport(
      session.extracted_profile,
      session.jd_text,
      session.history,
      readiness_score,
      category,
      session.status,
    );

    await sessionStore.updateSession(session.session_id, {
      reportData
    });

    logger.info("Report generated", {
      session_id: session.session_id,
      readiness_score,
      category,
    });

    return res.status(200).json({
      session_id: session.session_id,
      extracted_profile: session.extracted_profile,
      jd_match: session.jd_match,
      readiness_score,
      category,
      integrity_score,
      ...reportData,
      history: session.history,
      status: session.status,
    });
  } catch (err) {
    return next(err);
  }
});

// ---------------------------------------------------------------------------
// GET /api/session/:id/summary
// ---------------------------------------------------------------------------

router.get("/:id/summary", async (req, res, next) => {
  try {
    const session = await sessionStore.getSession(req.params.id);
    if (!session) return res.status(404).json({ error: "Session not found." });

    const skip_count = session.history.filter(h => h.skipped).length;
    const terminated_early = session.status === "TERMINATED_EARLY";
    const role_relevance_score = session.extracted_profile?.role_relevance_score ?? 5;
    
    const { readiness_score, category, integrity_score } = scorer.calculateFinalScore(
      session.history,
      role_relevance_score,
      terminated_early,
      session.violations || [],
      skip_count
    );

    res.status(200).json({
      session_id: session.session_id,
      status: session.status,
      extracted_profile: session.extracted_profile,
      jd_match: session.jd_match,
      readiness_score,
      category,
      integrity_score,
      history: session.history,
      ended_at: session.ended_at,
      ...(session.reportData || {})
    });
  } catch(err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// POST /api/session/email
// ---------------------------------------------------------------------------

router.post("/email", async (req, res, next) => {
  try {
    const { session_id, email, reportData } = req.body;
    if (!session_id || !email || !reportData) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const result = await emailService.sendReportEmail(email, reportData, session_id);
    return res.status(200).json(result);
  } catch(err) {
    next(err);
  }
});

// ---------------------------------------------------------------------------
// GET /api/session/:id
// ---------------------------------------------------------------------------

router.get("/:id", async (req, res, next) => {
  try {
    const session = await sessionStore.getSession(req.params.id);

    if (!session) {
      return res.status(404).json({ error: "Session not found." });
    }

    return res.status(200).json(session);
  } catch (err) {
    return next(err);
  }
});

module.exports = router;

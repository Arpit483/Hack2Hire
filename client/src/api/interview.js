import axios from "axios";

// All requests go through Vite's proxy (/api → http://localhost:5000)
const api = axios.create({ baseURL: "/api" });

// ── Request interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Surface a clean error message from the backend if available
    const message =
      err?.response?.data?.error ??
      err?.response?.data?.message ??
      err?.message ??
      "An unexpected error occurred";
    const enhanced = new Error(message);
    enhanced.status = err?.response?.status;
    enhanced.data = err?.response?.data;
    return Promise.reject(enhanced);
  },
);

/**
 * POST /api/session/start
 * Accepts multipart FormData: { resume?: File, resume_text?: string, jd: string }
 * Returns: { session_id, extracted_profile, total_questions }
 */
export async function startSession(formData) {
  const { data } = await api.post("/session/start", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/**
 * GET /api/session/:sessionId
 * Returns the full session object.
 */
export async function getSession(sessionId) {
  const { data } = await api.get(`/session/${sessionId}`);
  return data;
}

/**
 * POST /api/session/begin
 * Transitions session from BRIEFING → IN_PROGRESS and returns first question.
 * Returns: { question, difficulty, time_limit, question_number, total }
 */
export async function beginInterview(sessionId) {
  const { data } = await api.post("/session/begin", { session_id: sessionId });
  return data;
}

/**
 * POST /api/session/answer
 * Submits the candidate's answer for the current question.
 * Returns: { scored, next_question?, difficulty?, time_limit?, question_number?, total?, interview_ended, reason? }
 */
export async function submitAnswer(
  sessionId,
  answer,
  timeTaken,
  timedOut = false,
) {
  const payload =
    answer !== null && typeof answer === "object"
      ? { session_id: sessionId, ...answer }
      : {
          session_id: sessionId,
          answer,
          time_taken: timeTaken,
          timed_out: timedOut,
        };

  const { data } = await api.post("/session/answer", payload);
  return data;
}

/**
 * POST /api/session/report
 * Generates and returns the final AI report for a completed session.
 * Returns: { readiness_score, category, hiring_verdict, skill_breakdown, ... }
 */
export async function getReport(sessionId) {
  const { data } = await api.post("/session/report", { session_id: sessionId });
  return data;
}

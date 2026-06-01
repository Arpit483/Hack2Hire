/**
 * SessionContext
 *
 * Supports two API surfaces:
 *   NEW (Interview.jsx / Results.jsx):  session.sessionId, updateSession({...}), clearSession()
 *   OLD (Briefing.jsx / Landing.jsx):   session.session_id, setSession(), setInterviewState(),
 *                                        addToHistory(), setLoading(), setError(), resetSession()
 *
 * Both surfaces are intentionally kept in sync so pages written against either style continue
 * to work without any refactoring.
 */

import { createContext, useContext, useState } from "react";

const SessionContext = createContext(null);

const INITIAL = {
  sessionId: null,
  status: null,
  extractedProfile: null,
  totalQuestions: 10,
  currentQuestion: null,
  currentDifficulty: null,
  timeLimit: null,
  questionNumber: 1,
  history: [],
  consecutiveWeak: 0,
  loading: false,
  error: null,
};

export function SessionProvider({ children }) {
  const [state, setState] = useState(INITIAL);

  // ── New API ──────────────────────────────────────────────────────────────
  const updateSession = (updates) =>
    setState((prev) => ({ ...prev, ...updates }));

  const clearSession = () => setState(INITIAL);

  // ── Old / backward-compat API ─────────────────────────────────────────────
  /**
   * setSession(fullObject) – receives the raw server session response.
   * setSession(sessionId, profile) – two-arg form.
   */
  const setSession = (sessionIdOrObject, profileArg) => {
    if (sessionIdOrObject && typeof sessionIdOrObject === "object") {
      const d = sessionIdOrObject;
      setState((prev) => ({
        ...prev,
        sessionId: d.session_id ?? prev.sessionId,
        status: d.status ?? "BRIEFING",
        extractedProfile:
          d.extracted_profile ?? d.profile ?? prev.extractedProfile,
        totalQuestions: d.total_questions ?? prev.totalQuestions,
        history: d.history ?? prev.history,
        currentDifficulty: d.current_difficulty ?? prev.currentDifficulty,
      }));
    } else {
      setState((prev) => ({
        ...prev,
        sessionId: sessionIdOrObject,
        extractedProfile: profileArg ?? prev.extractedProfile,
        status: "BRIEFING",
      }));
    }
  };

  const setInterviewState = (interviewState) =>
    setState((prev) => ({ ...prev, status: interviewState }));

  const setCurrentQuestion = (
    question,
    difficulty,
    questionNumber,
    timeLimit,
    totalQuestions,
  ) =>
    setState((prev) => ({
      ...prev,
      currentQuestion: question,
      currentDifficulty: difficulty ?? prev.currentDifficulty,
      questionNumber: questionNumber ?? prev.questionNumber,
      timeLimit: timeLimit ?? prev.timeLimit,
      totalQuestions: totalQuestions ?? prev.totalQuestions,
    }));

  const addToHistory = (item) =>
    setState((prev) => ({ ...prev, history: [...prev.history, item] }));

  const setLoading = (loading) => setState((prev) => ({ ...prev, loading }));

  const setError = (error) =>
    setState((prev) => ({ ...prev, error, loading: false }));

  const resetSession = clearSession;

  // ── Normalised `session` object ───────────────────────────────────────────
  // Includes both camelCase (new pages) and snake_case (old pages) keys.
  const session = state.sessionId
    ? {
        // New-style keys (camelCase)
        ...state,
        // Old-style keys (snake_case) — Briefing.jsx reads these
        session_id: state.sessionId,
        extracted_profile: state.extractedProfile,
        total_questions: state.totalQuestions,
        current_difficulty: state.currentDifficulty,
      }
    : null;

  const value = {
    // Raw state spread — old hooks that destructure individual fields still work
    ...state,
    // Normalised session object
    session,
    // New API
    updateSession,
    clearSession,
    // Old / compat API
    setSession,
    setInterviewState,
    setCurrentQuestion,
    addToHistory,
    setLoading,
    setError,
    resetSession,
  };

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within <SessionProvider>");
  return ctx;
}

import { useCallback } from 'react'
import toast from 'react-hot-toast'
import { useSession } from '../context/SessionContext'
import * as interviewApi from '../api/interview'

/**
 * High-level interview orchestration hook.
 * Wraps all API calls with context updates and toast notifications.
 */
export function useInterview() {
  const {
    sessionId,
    currentQuestion,
    currentDifficulty,
    questionNumber,
    totalQuestions,
    history,
    loading,
    error,
    setSession,
    setInterviewState,
    setCurrentQuestion,
    addToHistory,
    setLoading,
    setError,
  } = useSession()

  // ─── startSession ────────────────────────────────────────────────────────────
  /**
   * Upload the candidate's resume and optional fields to bootstrap a session.
   * @param {FormData} formData
   * @returns {Promise<string>} session_id
   */
  const startSession = useCallback(
    async (formData) => {
      setLoading(true)
      try {
        const data = await interviewApi.startSession(formData)
        setSession(data.session_id, data.profile ?? null)
        toast.success('Profile analyzed successfully', {
          duration: 4000,
          icon: '🧠',
        })
        return data.session_id
      } catch (err) {
        setError(err.message)
        toast.error(err.message || 'Failed to analyze profile')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [setSession, setLoading, setError],
  )

  // ─── beginInterview ──────────────────────────────────────────────────────────
  /**
   * Transition from the briefing page into the first question.
   * @returns {Promise<object>} server response with first question data
   */
  const beginInterview = useCallback(async () => {
    if (!sessionId) throw new Error('No active session')
    setLoading(true)
    try {
      const data = await interviewApi.beginInterview(sessionId)
      setInterviewState('in_progress')
      setCurrentQuestion(
        data.question,
        data.difficulty    ?? 'medium',
        data.question_number ?? 1,
        data.time_limit    ?? 120,
        data.total_questions,
      )
      return data
    } catch (err) {
      setError(err.message)
      toast.error(err.message || 'Failed to begin interview')
      throw err
    } finally {
      setLoading(false)
    }
  }, [sessionId, setInterviewState, setCurrentQuestion, setLoading, setError])

  // ─── submitAnswer ────────────────────────────────────────────────────────────
  /**
   * Submit the candidate's typed answer for the current question.
   * Handles advancing to the next question or ending the interview.
   *
   * @param {string}  answer    – the candidate's response text
   * @param {number}  timeTaken – elapsed seconds
   * @param {boolean} timedOut  – true when the timer fired automatically
   * @returns {Promise<object>} server response
   */
  const submitAnswer = useCallback(
    async (answer, timeTaken, timedOut = false) => {
      if (!sessionId) throw new Error('No active session')
      setLoading(true)
      try {
        const data = await interviewApi.submitAnswer(
          sessionId,
          answer,
          timeTaken,
          timedOut,
        )

        // Record this Q&A pair in history
        addToHistory({
          question:        currentQuestion,
          answer,
          time_taken:      timeTaken,
          timed_out:       timedOut,
          difficulty:      currentDifficulty,
          question_number: questionNumber,
          score:           data.score    ?? null,
          feedback:        data.feedback ?? null,
        })

        if (data.interview_ended) {
          const newState = data.terminated_early ? 'terminated_early' : 'completed'
          setInterviewState(newState)

          if (data.terminated_early) {
            toast('Interview ended early', {
              icon: '⚠️',
              style: { background: '#1a1a2e', color: '#fff', border: '1px solid rgba(239,68,68,0.3)' },
              duration: 4000,
            })
          }
        } else if (data.next_question) {
          if (!timedOut) {
            toast.success('Answer submitted', { duration: 2000 })
          }
          setCurrentQuestion(
            data.next_question,
            data.next_difficulty    ?? 'medium',
            data.question_number    ?? questionNumber + 1,
            data.time_limit         ?? 120,
            data.total_questions    ?? totalQuestions,
          )
        }

        return data
      } catch (err) {
        setError(err.message)
        toast.error(err.message || 'Failed to submit answer')
        throw err
      } finally {
        setLoading(false)
      }
    },
    [
      sessionId,
      currentQuestion,
      currentDifficulty,
      questionNumber,
      totalQuestions,
      addToHistory,
      setInterviewState,
      setCurrentQuestion,
      setLoading,
      setError,
    ],
  )

  // ─── fetchReport ─────────────────────────────────────────────────────────────
  /**
   * Request the full post-interview report from the server.
   * @returns {Promise<object>} report data
   */
  const fetchReport = useCallback(async () => {
    if (!sessionId) throw new Error('No active session')
    setLoading(true)
    try {
      const data = await interviewApi.getReport(sessionId)
      setInterviewState('completed')
      toast.success('Report ready', {
        icon: '📊',
        duration: 3000,
      })
      return data
    } catch (err) {
      setError(err.message)
      toast.error(err.message || 'Failed to load report')
      throw err
    } finally {
      setLoading(false)
    }
  }, [sessionId, setInterviewState, setLoading, setError])

  // ─── handleTimerExpiry ───────────────────────────────────────────────────────
  /**
   * Called by the countdown timer when time reaches zero.
   * Auto-submits an empty answer and shows a toast.
   * @returns {Promise<object>}
   */
  const handleTimerExpiry = useCallback(async () => {
    toast("Time's up! Moving to next question", {
      icon: '⏰',
      style: { background: '#1a1a2e', color: '#fff', border: '1px solid rgba(239,68,68,0.3)' },
      duration: 3000,
    })
    return submitAnswer('', 0, true)
  }, [submitAnswer])

  return {
    // Actions
    startSession,
    beginInterview,
    submitAnswer,
    fetchReport,
    handleTimerExpiry,
    // State pass-through for convenience
    sessionId,
    currentQuestion,
    currentDifficulty,
    questionNumber,
    totalQuestions,
    history,
    loading,
    error,
  }
}

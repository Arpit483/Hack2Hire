import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Countdown timer hook for the interview question timer.
 *
 * @param {number}    timeLimit  – total seconds for the timer (resets when this changes)
 * @param {Function}  onExpire   – called once when timeLeft reaches 0
 * @param {boolean}   isActive   – when set to true externally, auto-starts the timer
 *
 * @returns {{
 *   timeLeft:    number,
 *   isRunning:   boolean,
 *   startTimer:  () => void,
 *   stopTimer:   () => void,
 *   resetTimer:  (newLimit?: number) => void,
 *   percentLeft: number,   // 0–100, percentage of original time remaining
 * }}
 */
export function useTimer(timeLimit, onExpire, isActive = false) {
  const [timeLeft,  setTimeLeft]  = useState(timeLimit)
  const [isRunning, setIsRunning] = useState(false)

  const intervalRef    = useRef(null)
  const onExpireRef    = useRef(onExpire)
  const hasExpiredRef  = useRef(false)

  // Keep the onExpire callback ref fresh without restarting the interval
  useEffect(() => {
    onExpireRef.current = onExpire
  }, [onExpire])

  // Reset internal state whenever the question changes (timeLimit changes)
  useEffect(() => {
    clearInterval(intervalRef.current)
    setIsRunning(false)
    setTimeLeft(timeLimit)
    hasExpiredRef.current = false
  }, [timeLimit])

  // Auto-start when the parent signals isActive
  useEffect(() => {
    if (isActive) {
      hasExpiredRef.current = false
      setIsRunning(true)
    }
  }, [isActive])

  // Core tick interval – created/destroyed whenever isRunning toggles
  useEffect(() => {
    if (!isRunning) {
      clearInterval(intervalRef.current)
      return
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [isRunning])

  // Watch for expiry in a separate effect to avoid calling setState inside setState
  useEffect(() => {
    if (timeLeft === 0 && isRunning) {
      clearInterval(intervalRef.current)
      setIsRunning(false)
      if (!hasExpiredRef.current) {
        hasExpiredRef.current = true
        onExpireRef.current?.()
      }
    }
  }, [timeLeft, isRunning])

  // ─── Controls ──────────────────────────────────────────────────────────────

  /** Begin (or resume) the countdown. */
  const startTimer = useCallback(() => {
    hasExpiredRef.current = false
    setIsRunning(true)
  }, [])

  /** Pause the countdown without resetting it. */
  const stopTimer = useCallback(() => {
    clearInterval(intervalRef.current)
    setIsRunning(false)
  }, [])

  /**
   * Stop and reset the countdown.
   * @param {number} [newLimit] – optional override for the time limit; defaults to original timeLimit
   */
  const resetTimer = useCallback(
    (newLimit) => {
      clearInterval(intervalRef.current)
      setIsRunning(false)
      hasExpiredRef.current = false
      setTimeLeft(newLimit ?? timeLimit)
    },
    [timeLimit],
  )

  // Clamp to [0, 100] to guard against floating-point edge cases
  const percentLeft = timeLimit > 0
    ? Math.min(100, Math.max(0, (timeLeft / timeLimit) * 100))
    : 0

  return {
    timeLeft,
    isRunning,
    startTimer,
    stopTimer,
    resetTimer,
    percentLeft,
  }
}

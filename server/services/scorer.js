"use strict";

/**
 * Scoring and adaptive difficulty logic for Hack2Hire interviews.
 *
 * Weighted score formula:
 *   weighted = accuracy*0.30 + clarity*0.20 + depth*0.25 + relevance*0.15 + time_efficiency*0.10
 */

const WEIGHTS = {
  accuracy: 0.30,
  clarity: 0.20,
  depth: 0.25,
  relevance: 0.15,
  time_efficiency: 0.10,
};

const DIFFICULTY_UPGRADE = { easy: "medium", medium: "hard", hard: "hard" };
const DIFFICULTY_DOWNGRADE = { easy: "easy", medium: "easy", hard: "medium" };

/**
 * Calculate a time-efficiency score (0–10) based on how quickly the
 * candidate answered relative to the question's time limit.
 *
 * @param {number} time_taken   - Seconds the candidate used.
 * @param {number} time_limit   - Allowed seconds for the question.
 * @param {boolean} timed_out  - True if the candidate did not answer in time.
 * @returns {number} Time-efficiency score.
 */
function calculateTimeEfficiency(time_taken, time_limit, timed_out) {
  if (timed_out) return 0;
  if (time_taken <= time_limit * 0.8) return 10;
  if (time_taken <= time_limit) return 7;
  if (time_taken <= time_limit * 1.2) return 4;
  return 1;
}

/**
 * Calculate the composite weighted score (0–10).
 * If the answer was timed out, all dimension scores are forced to 0.
 *
 * @param {Object} scores - { accuracy, clarity, depth, relevance } from Gemini.
 * @param {number} time_efficiency - Result of calculateTimeEfficiency.
 * @param {boolean} timed_out
 * @returns {number} Weighted score rounded to 2 decimal places.
 */
function calculateWeightedScore(scores, time_efficiency, timed_out) {
  if (timed_out) return 0;

  const { accuracy = 0, clarity = 0, depth = 0, relevance = 0 } = scores;

  const weighted =
    accuracy * WEIGHTS.accuracy +
    clarity * WEIGHTS.clarity +
    depth * WEIGHTS.depth +
    relevance * WEIGHTS.relevance +
    time_efficiency * WEIGHTS.time_efficiency;

  return Math.round(weighted * 100) / 100;
}

/**
 * Handle a skipped answer.
 * @returns {Object} Zero scores and 0 time efficiency.
 */
function handleSkippedAnswer() {
  return {
    scores: { accuracy: 0, clarity: 0, depth: 0, relevance: 0 },
    time_efficiency: 0,
    weighted_score: 0,
    brief_feedback: "Question skipped by candidate.",
  };
}

/**
 * Determine the next question difficulty based on the candidate's last weighted score.
 *
 * @param {string} current_difficulty - "easy" | "medium" | "hard"
 * @param {number} weighted_score
 * @returns {string} Next difficulty level.
 */
function getNextDifficulty(current_difficulty, weighted_score) {
  if (weighted_score >= 7.5) {
    return DIFFICULTY_UPGRADE[current_difficulty] || current_difficulty;
  }
  if (weighted_score >= 5.0) {
    return current_difficulty;
  }
  return DIFFICULTY_DOWNGRADE[current_difficulty] || current_difficulty;
}

/**
 * Update the consecutive-weak counter.
 * A score below 3.5 is considered "weak".
 *
 * @param {number} current_count - Current consecutive_weak value.
 * @param {number} weighted_score
 * @returns {number} Updated consecutive_weak value.
 */
function updateConsecutiveWeak(current_count, weighted_score) {
  if (weighted_score < 3.5) {
    return current_count + 1;
  }
  return 0;
}

/**
 * Determine whether the interview should be terminated early.
 * Triggers when the candidate has scored below 3.5 on 3+ consecutive answers
 * AND at least 3 questions have already been answered.
 *
 * @param {number} consecutive_weak
 * @param {number} current_index - Zero-based index of the last answered question.
 * @returns {boolean}
 */
function shouldTerminateEarly(consecutive_weak, current_index) {
  return consecutive_weak >= 3 && current_index >= 3;
}

/**
 * Calculate the final readiness score (0–100) from the completed interview.
 *
 * Base: average weighted_score across all answered questions mapped to 0–100.
 * Bonus: +5 if role_relevance_score >= 8.
 * Penalty: -10 if interview was terminated early.
 * Result clamped to [0, 100].
 *
 * @param {Object[]} history - Array of history items with `weighted_score`.
 * @param {number}   role_relevance_score - From extracted_profile (0–10).
 * @param {boolean}  terminated_early
 * @returns {{ readiness_score: number, category: string }}
 */
function calculateFinalScore(history, role_relevance_score, terminated_early, violations = [], skip_count = 0) {
  if (!history || history.length === 0) {
    return { readiness_score: 0, category: "Needs Improvement", integrity_score: 100 };
  }

  const avgWeighted =
    history.reduce((sum, item) => sum + (item.weighted_score || 0), 0) /
    history.length;

  // Map 0–10 weighted average to 0–100 base score
  let score = avgWeighted * 10;

  if (role_relevance_score >= 8) {
    score += 5;
  }

  if (terminated_early) {
    score -= 10;
  }

  // Deduct 3 points for each skip
  score -= (skip_count * 3);

  // Anti-Cheat: 10 points per violation
  const integrity_score = Math.max(0, 100 - (violations.length * 10));

  const readiness_score = Math.min(100, Math.max(0, Math.round(score)));

  let category;
  if (readiness_score >= 75) {
    category = "Strong";
  } else if (readiness_score >= 50) {
    category = "Average";
  } else {
    category = "Needs Improvement";
  }

  return { readiness_score, category };
}

module.exports = {
  calculateTimeEfficiency,
  calculateWeightedScore,
  handleSkippedAnswer,
  getNextDifficulty,
  shouldTerminateEarly,
  updateConsecutiveWeak,
  calculateFinalScore,
};

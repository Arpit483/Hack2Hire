/**
 * Returns a Tailwind CSS text-color class for a score on a 0–10 scale.
 * @param {number} score
 * @returns {string}
 */
export function getScoreColor(score) {
  if (score >= 7.5) return 'text-green-400'
  if (score >= 5)   return 'text-yellow-400'
  return 'text-red-400'
}

/**
 * Returns a hex color string for a score on a 0–100 scale.
 * @param {number} score
 * @returns {string}
 */
export function getScoreColorHex(score) {
  if (score >= 75) return '#10B981'
  if (score >= 50) return '#F59E0B'
  return '#EF4444'
}

/**
 * Returns a Tailwind CSS text-color class for a performance category.
 * @param {'Strong'|'Average'|'Needs Improvement'|string} category
 * @returns {string}
 */
export function getCategoryColor(category) {
  switch (category) {
    case 'Strong':             return 'text-green-400'
    case 'Average':            return 'text-yellow-400'
    case 'Needs Improvement':  return 'text-red-400'
    default:                   return 'text-gray-400'
  }
}

/**
 * Returns a Tailwind CSS text-color class for a question difficulty level.
 * @param {'easy'|'medium'|'hard'|string} difficulty
 * @returns {string}
 */
export function getDifficultyColor(difficulty) {
  switch (difficulty?.toLowerCase()) {
    case 'easy':   return 'text-blue-400'
    case 'medium': return 'text-yellow-400'
    case 'hard':   return 'text-red-400'
    default:       return 'text-gray-400'
  }
}

/**
 * Formats a duration in seconds into a human-readable string.
 * Examples: 90 → "1m 30s", 60 → "1m", 45 → "45s"
 * @param {number} seconds
 * @returns {string}
 */
export function formatTime(seconds) {
  if (seconds <= 0) return '0s'
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return s > 0 ? `${m}m ${s}s` : `${m}m`
}

/**
 * Returns the Lucide icon component name that best represents a question type.
 * @param {'technical'|'conceptual'|'behavioral'|'scenario'|string} type
 * @returns {string}
 */
export function getQuestionTypeIcon(type) {
  switch (type?.toLowerCase()) {
    case 'technical':   return 'Code2'
    case 'conceptual':  return 'Lightbulb'
    case 'behavioral':  return 'Users'
    case 'scenario':    return 'GitBranch'
    default:            return 'MessageSquare'
  }
}

/**
 * Returns a Tailwind CSS text-color class for an improvement priority level.
 * @param {'High'|'Medium'|'Low'|string} priority
 * @returns {string}
 */
export function getPriorityColor(priority) {
  switch (priority) {
    case 'High':   return 'text-red-400'
    case 'Medium': return 'text-yellow-400'
    case 'Low':    return 'text-blue-400'
    default:       return 'text-gray-400'
  }
}

/**
 * Returns background + border Tailwind classes for a difficulty badge.
 * @param {'easy'|'medium'|'hard'|string} difficulty
 * @returns {string}
 */
export function getDifficultyBadgeClass(difficulty) {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return 'bg-blue-500/10 text-blue-400 border-blue-500/20'
    case 'medium':
      return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
    case 'hard':
      return 'bg-red-500/10 text-red-400 border-red-500/20'
    default:
      return 'bg-gray-500/10 text-gray-400 border-gray-500/20'
  }
}

/**
 * Clamps a number between min and max (inclusive).
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

/**
 * Converts a 0–10 score to a 0–100 percentage.
 * @param {number} score
 * @returns {number}
 */
export function scoreTo100(score) {
  return clamp(Math.round(score * 10), 0, 100)
}

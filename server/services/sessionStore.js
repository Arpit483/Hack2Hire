"use strict";

/**
 * In-memory session store backed by a Map.
 * Suitable for single-process development; swap for Redis/DB in production.
 */

const store = new Map();

/**
 * Create and persist a new session.
 * @param {Object} data - Full session object (must contain session_id).
 * @returns {Object} The stored session.
 */
function createSession(data) {
  if (!data || !data.session_id) {
    throw new Error("createSession: data must include a session_id field");
  }
  store.set(data.session_id, { ...data });
  return store.get(data.session_id);
}

/**
 * Retrieve a session by ID.
 * @param {string} id - Session ID.
 * @returns {Object|null} Session object or null if not found.
 */
function getSession(id) {
  return store.has(id) ? { ...store.get(id) } : null;
}

/**
 * Merge updates into an existing session.
 * @param {string} id - Session ID.
 * @param {Object} updates - Partial fields to merge.
 * @returns {Object|null} Updated session or null if session not found.
 */
function updateSession(id, updates) {
  if (!store.has(id)) return null;
  const existing = store.get(id);
  const updated = { ...existing, ...updates };
  store.set(id, updated);
  return { ...updated };
}

/**
 * Remove a session from the store.
 * @param {string} id - Session ID.
 * @returns {boolean} True if deleted, false if not found.
 */
function deleteSession(id) {
  return store.delete(id);
}

/**
 * Return all sessions as an array.
 * @returns {Object[]} Array of all session objects.
 */
function getAllSessions() {
  return Array.from(store.values()).map((s) => ({ ...s }));
}

module.exports = {
  createSession,
  getSession,
  updateSession,
  deleteSession,
  getAllSessions,
};

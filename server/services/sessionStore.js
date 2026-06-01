"use strict";

const Session = require("../models/Session");
const logger = require("../utils/logger");

/**
 * MongoDB-backed session store.
 */

/**
 * Create and persist a new session.
 * @param {Object} data - Full session object (must contain session_id).
 * @returns {Promise<Object>} The stored session.
 */
async function createSession(data) {
  if (!data || !data.session_id) {
    throw new Error("createSession: data must include a session_id field");
  }
  const session = new Session(data);
  await session.save();
  logger.info(`Session stored: ${data.session_id}`);
  return session.toObject();
}

/**
 * Retrieve a session by ID.
 * @param {string} id - Session ID.
 * @returns {Promise<Object|null>} Session object or null if not found.
 */
async function getSession(id) {
  const session = await Session.findOne({ session_id: id }).lean();
  return session;
}

/**
 * Merge updates into an existing session.
 * @param {string} id - Session ID.
 * @param {Object} updates - Partial fields to merge.
 * @returns {Promise<Object|null>} Updated session or null if session not found.
 */
async function updateSession(id, updates) {
  const session = await Session.findOneAndUpdate(
    { session_id: id },
    { $set: updates },
    { new: true }
  ).lean();
  return session;
}

/**
 * Remove a session from the store.
 * @param {string} id - Session ID.
 * @returns {Promise<boolean>} True if deleted, false if not found.
 */
async function deleteSession(id) {
  const result = await Session.deleteOne({ session_id: id });
  return result.deletedCount > 0;
}

/**
 * Return all sessions as an array.
 * @returns {Promise<Object[]>} Array of all session objects.
 */
async function getAllSessions() {
  return await Session.find().lean();
}

module.exports = {
  createSession,
  getSession,
  updateSession,
  deleteSession,
  getAllSessions,
};

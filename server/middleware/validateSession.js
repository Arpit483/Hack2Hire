"use strict";

const sessionStore = require("../services/sessionStore");

/**
 * Express middleware that validates the session_id from the request body.
 *
 * - If session_id is missing → 400
 * - If session not found in store → 404
 * - Otherwise attaches the session to req.session and calls next()
 */
async function validateSession(req, res, next) {
  const { session_id } = req.body;

  if (!session_id) {
    return res
      .status(400)
      .json({ error: "session_id is required in the request body." });
  }

  try {
    const session = await sessionStore.getSession(session_id);

    if (!session) {
      return res.status(404).json({ error: "Session not found." });
    }

    req.session = session;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = validateSession;

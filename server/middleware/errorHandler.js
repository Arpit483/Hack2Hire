"use strict";

const logger = require("../utils/logger");

/**
 * Centralised Express error-handler middleware.
 *
 * Handles:
 *   - express-validator ValidationError arrays  → 400
 *   - Errors with a numeric .status / .statusCode  → that code
 *   - "not found" errors (by name or message)  → 404
 *   - Everything else  → 500
 *
 * Always returns: { error: string, status: number }
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // --- express-validator ValidationError array ---
  if (Array.isArray(err) && err.length > 0 && err[0].msg) {
    const message = err.map((e) => e.msg).join("; ");
    logger.warn("Validation error", { path: req.path, errors: err });
    return res.status(400).json({ error: message, status: 400 });
  }

  // --- Multer / file upload errors ---
  if (err.code === "LIMIT_FILE_SIZE") {
    logger.warn("File too large", { path: req.path });
    return res
      .status(400)
      .json({ error: "Uploaded file exceeds the 10 MB limit.", status: 400 });
  }

  if (err.code === "INVALID_FILE_TYPE") {
    logger.warn("Invalid file type", { path: req.path });
    return res
      .status(400)
      .json({ error: "Only PDF files are accepted.", status: 400 });
  }

  // --- Not-found errors ---
  const notFoundNames = ["NotFoundError", "CastError"];
  const isNotFound =
    notFoundNames.includes(err.name) ||
    (err.message && err.message.toLowerCase().includes("not found"));

  if (isNotFound && !err.status) {
    logger.warn("Resource not found", { path: req.path, message: err.message });
    return res
      .status(404)
      .json({ error: err.message || "Not found.", status: 404 });
  }

  // --- Explicit status code on the error object ---
  const statusCode =
    (typeof err.status === "number" && err.status) ||
    (typeof err.statusCode === "number" && err.statusCode);

  if (statusCode && statusCode >= 400 && statusCode < 600) {
    logger.warn("Client / upstream error", {
      path: req.path,
      status: statusCode,
      message: err.message,
    });
    return res
      .status(statusCode)
      .json({ error: err.message || "An error occurred.", status: statusCode });
  }

  // --- Catch-all: internal server error ---
  logger.error("Unhandled server error", {
    path: req.path,
    message: err.message,
    stack: err.stack,
  });

  return res.status(500).json({
    error:
      process.env.NODE_ENV === "production"
        ? "Internal server error."
        : err.message || "Internal server error.",
    status: 500,
  });
}

module.exports = errorHandler;

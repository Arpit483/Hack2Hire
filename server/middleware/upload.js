"use strict";

const multer = require("multer");
const path = require("path");

/**
 * Multer instance configured for PDF uploads.
 * Uses memory storage so the raw Buffer is available to pdf-parse without
 * writing to disk first.
 *
 * Limits: 10 MB per file.
 * Accepted: application/pdf or .pdf extension.
 */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter(_req, file, cb) {
    const isPdf =
      file.mimetype === "application/pdf" ||
      path.extname(file.originalname).toLowerCase() === ".pdf";

    if (isPdf) {
      cb(null, true);
    } else {
      const err = new Error("Only PDF files are accepted.");
      err.code = "INVALID_FILE_TYPE";
      cb(err, false);
    }
  },
});

module.exports = upload;

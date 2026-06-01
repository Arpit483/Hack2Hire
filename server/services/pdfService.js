"use strict";

const pdfParse = require("pdf-parse");

/**
 * Extract plain text from a PDF buffer.
 *
 * @param {Buffer} buffer - Raw bytes of the PDF file.
 * @returns {Promise<string>} Extracted text content.
 * @throws {Error} If the buffer is not valid PDF data or parsing fails.
 */
async function extractTextFromPDF(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new Error(
      "extractTextFromPDF: expected a Buffer but received " + typeof buffer
    );
  }

  let data;
  try {
    data = await pdfParse(buffer);
  } catch (err) {
    throw new Error(`PDF parsing failed: ${err.message}`);
  }

  const text = (data.text || "").trim();

  if (text.length === 0) {
    throw new Error(
      "PDF parsed successfully but no text content was found. " +
        "The file may be image-based or password-protected."
    );
  }

  return text;
}

module.exports = { extractTextFromPDF };

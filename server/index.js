"use strict";

// Must be loaded before anything else so process.env is populated
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const logger = require("./utils/logger");
const sessionRoutes = require("./routes/session");
const errorHandler = require("./middleware/errorHandler");
const connectDB = require("./services/db");

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

// Connect to MongoDB
connectDB();

// ---------------------------------------------------------------------------
// CORS
// ---------------------------------------------------------------------------
app.use(
  cors({
    origin: CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

// ---------------------------------------------------------------------------
// Body parsers
// Note: multipart/form-data for file uploads is handled by multer inside
// the individual route that needs it (routes/session.js → POST /start).
// ---------------------------------------------------------------------------
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

// ---------------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------------
app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------
app.use("/api/session", sessionRoutes);

// ---------------------------------------------------------------------------
// 404 handler for unmatched routes
// ---------------------------------------------------------------------------
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found.", status: 404 });
});

// ---------------------------------------------------------------------------
// Centralised error handler — MUST be the last middleware registered
// ---------------------------------------------------------------------------
app.use(errorHandler);

// ---------------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------------
app.listen(PORT, () => {
  logger.info(`Hack2Hire server running on port ${PORT}`, {
    env: process.env.NODE_ENV || "development",
    client: CLIENT_URL,
  });
});

module.exports = app;

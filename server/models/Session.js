"use strict";

const mongoose = require("mongoose");

const SessionSchema = new mongoose.Schema(
  {
    session_id: { type: String, required: true, unique: true },
    status: { type: String, default: "BRIEFING" },
    resume_text: { type: String },
    jd_text: { type: String },
    extracted_profile: { type: mongoose.Schema.Types.Mixed },
    jd_match: { type: mongoose.Schema.Types.Mixed },
    question_bank: { type: mongoose.Schema.Types.Mixed },
    current_difficulty: { type: String, default: "easy" },
    questions_asked: [{ type: String }],
    follow_up_used: { type: Boolean, default: false },
    history: [{ type: mongoose.Schema.Types.Mixed }],
    consecutive_weak: { type: Number, default: 0 },
    total_questions: { type: Number, default: 10 },
    current_index: { type: Number, default: 0 },
    started_at: { type: Date },
    ended_at: { type: Date },
    violations: [{ type: mongoose.Schema.Types.Mixed }], // For anti-cheat
    reportData: { type: mongoose.Schema.Types.Mixed }, // to store Gemini report analysis
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", SessionSchema);

# Hack2Hire — AI-Powered Mock Interview Platform

> Interview Like It's Real. Powered by Google Gemini.

Hack2Hire is a full-stack MVP that delivers adaptive, AI-driven technical mock interviews personalized to a candidate's resume and target job description. It uses **Google Gemini 1.5 Flash** for question generation, answer scoring, and report generation.

---

## Features

- **Resume Analysis** — Upload a PDF or paste resume text; Gemini extracts your profile, skills, and experience.
- **Personalized Question Bank** — 15 questions (5 easy / 5 medium / 5 hard) generated from your resume + JD.
- **Adaptive Difficulty** — Questions get harder or easier based on your answers in real time.
- **5-Dimensional Scoring** — Accuracy, Clarity, Depth, Relevance, and Time Efficiency.
- **Early Termination** — 3 consecutive weak answers trigger an early end (mirrors real interviews).
- **Full AI Report** — Post-interview breakdown: readiness score, skill levels, strengths, weaknesses, and actionable feedback.
- **Rich UI** — Dark theme, Framer Motion animations, Recharts visualizations, countdown timer.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Recharts |
| Backend | Node.js, Express, Multer, pdf-parse |
| AI | Google Gemini 1.5 Flash (`@google/generative-ai`) |
| State | React Context + useReducer |
| Routing | React Router v6 |

---

## Prerequisites

- Node.js >= 18
- A **Google Gemini API key** — get one free at [Google AI Studio](https://aistudio.google.com/app/apikey)

---

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd hack2hire
```

### 2. Configure environment

```bash
# Create server env file
cp .env.example server/.env
```

Edit `server/.env` and add your Gemini API key:
```
GEMINI_API_KEY=your_actual_key_here
```

### 3. Start the backend

```bash
cd server
npm install          # skip if node_modules already exists
npm run dev          # starts on http://localhost:5000
```

### 4. Start the frontend

```bash
cd ../client
npm install
npm run dev          # starts on http://localhost:5173
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Project Structure

```
hack2hire/
├── client/                   # React + Vite frontend
│   ├── public/logo.svg
│   └── src/
│       ├── api/              # Axios API clients
│       ├── components/       # UI components
│       │   ├── briefing/
│       │   ├── interview/
│       │   ├── landing/
│       │   ├── layout/
│       │   └── results/
│       ├── context/          # Session state (React Context)
│       ├── hooks/            # useInterview, useTimer
│       ├── pages/            # Landing, Briefing, Interview, Results
│       ├── styles/           # globals.css
│       └── utils/            # scoreUtils.js
│
└── server/                   # Express backend
    ├── middleware/            # errorHandler, validateSession, upload
    ├── routes/session.js     # All API routes
    ├── services/
    │   ├── geminiService.js  # Gemini prompts + retry logic
    │   ├── pdfService.js     # PDF text extraction
    │   ├── scorer.js         # Weighted scoring + adaptive logic
    │   └── sessionStore.js   # In-memory session Map
    └── utils/logger.js       # Winston logger
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/session/start` | Upload resume + JD → analyze + create session |
| POST | `/api/session/begin` | Start the interview, get first question |
| POST | `/api/session/answer` | Submit answer, get score + next question |
| POST | `/api/session/report` | Generate full AI report |
| GET  | `/api/session/:id` | Retrieve session state (for page recovery) |

---

## Session State Machine

```
IDLE → ANALYZING → BRIEFING → IN_PROGRESS → COMPLETED
                                          ↘ TERMINATED_EARLY
```

---

## Scoring Logic

**Weighted Score** (per question, 0–10):
```
weighted = accuracy×0.30 + clarity×0.20 + depth×0.25 + relevance×0.15 + time_efficiency×0.10
```

**Time Efficiency**:
| Condition | Score |
|-----------|-------|
| ≤ 80% of time limit | 10 |
| ≤ 100% of time limit | 7 |
| ≤ 120% of time limit | 4 |
| > 120% of time limit | 1 |
| Timed out | 0 |

**Adaptive Difficulty**:
- Score ≥ 7.5 → upgrade difficulty
- Score 5.0–7.4 → same difficulty
- Score < 5.0 → downgrade difficulty

**Final Readiness Score** (0–100):
- Base: average of all weighted scores × 10
- Bonus: +5 if role relevance score ≥ 8
- Penalty: −10 if terminated early
- Capped at 0–100

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | ✅ | Google Gemini API key |
| `PORT` | No | Server port (default: 5000) |
| `CLIENT_URL` | No | CORS origin (default: http://localhost:5173) |
| `NODE_ENV` | No | Environment (development/production) |

---

## Notes

- **Sessions are in-memory** — restarting the server clears all sessions. For production, replace `sessionStore.js` with a Redis or database-backed store.
- **PDF uploads** are stored temporarily in `server/uploads/` and not persisted.
- The Gemini API has rate limits. If you hit them, answers fall back to neutral scores (5/10) rather than crashing.

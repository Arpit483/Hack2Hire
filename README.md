# Hack2Hire: AI-Powered Mock Interview Platform

## 🔗 Project Demo & Resources

### Google Drive (Source Code, Assets & Documentation)

**https://drive.google.com/drive/folders/13aRHL7bOoeiobGy0lDGFRDfIxOzlsIrZ?usp=sharing**

---

Hack2Hire is an advanced, competition-winning AI mock interview platform that simulates realistic technical and behavioral interviews. Powered by **Google Gemini 2.5 Flash**, it analyzes your resume and target job description to generate personalized, adaptive interview sessions.

## 🚀 Key Features

### 🎙️ Voice Input (Web Speech API)

Answer interview questions naturally using your voice instead of typing.

### 🧠 AI Follow-Up Questions

The AI dynamically generates follow-up questions whenever an answer lacks depth, clarity, or sufficient detail.

### 🛡️ Anti-Cheat System

Detects tab switching and window blurring events, applies integrity penalties, and can terminate the interview after repeated violations.

### 📊 Resume vs. JD Match Analysis

Provides a visual circular progress indicator highlighting:

* Matched Skills
* Missing Skills
* Experience Gaps

### ⏭️ Question Skip Feature

Skip difficult questions (up to 2 times) with a small score penalty.

### 📄 PDF Report Export

Generate and download a detailed multi-page interview performance report using:

* jsPDF
* html2canvas

### 🔗 Shareable Report Link

Create and copy a direct link to share interview results with peers, mentors, or recruiters.

### ✨ Premium Landing Page

Modern UI featuring:

* Glassmorphism Design
* Floating Code Snippets
* Typewriter Animations
* Interactive Elements
* Architecture Visualization

### 📧 Email Result Delivery

Send complete interview reports directly to any email address using Nodemailer.

### 🗄️ MongoDB Session Storage

Uses MongoDB and Mongoose for reliable, scalable, and persistent interview session management.

### 🏗️ Interactive Architecture Diagram

Visual representation of:

* React Frontend
* Express Backend
* MongoDB Database
* Gemini AI Integration

### 📜 Interview History Dashboard

Track previous interviews, scores, feedback, and hiring verdicts through a unified dashboard powered by local storage.

---

## 🛠️ Technology Stack

### Frontend

* React
* Vite
* Tailwind CSS
* Framer Motion
* Lucide React
* html2canvas
* jsPDF

### Backend

* Node.js
* Express.js
* Mongoose
* Nodemailer

### AI Engine

* Google Gemini 2.5 Flash

### Database

* MongoDB (Local or Atlas)

---

## 📦 Installation & Setup

### Prerequisites

* Node.js (v18+ recommended)
* MongoDB (Local or Atlas)
* Google Gemini API Key

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file:

```env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=mongodb://127.0.0.1:27017/hack2hire

EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

Start the backend:

```bash
npm run dev
```

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

---

## 🎮 How to Use

1. Visit `http://localhost:5173`
2. Upload your resume (PDF).
3. Paste the target Job Description.
4. Review the JD Match Analysis and Interview Briefing.
5. Start the interview and answer questions using voice or text.
6. Complete the interview while maintaining integrity to avoid anti-cheat penalties.
7. View your detailed performance report.
8. Export the report as a PDF or send it via email.
9. Access previous interview records from the History Dashboard.

---

## 🏆 Hackathon Highlights

Hack2Hire was designed to deliver a recruiter-grade mock interview experience through:

* AI-powered personalized interviews
* Dynamic follow-up questioning
* Real-time resume-to-job matching
* Interview integrity monitoring
* Detailed performance analytics
* Professional UI/UX design
* Scalable full-stack architecture

---

## 👨‍💻 Developed For

**AI Hackathon 2026**

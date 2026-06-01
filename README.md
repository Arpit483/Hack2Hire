# Hack2Hire: AI-Powered Mock Interview Platform

Hack2Hire is an advanced, competition-winning AI mock interview platform that simulates realistic technical and behavioral interviews. Powered by Google Gemini 2.5 Flash, it analyzes your resume and target job description to generate personalized, adaptive interview sessions.

## 🚀 Key Features (Hackathon Upgrades)

1. **🎙️ Voice Input (Web Speech API)** - Answer questions naturally using your voice instead of typing.
2. **🧠 AI Follow-Up Questions** - The AI dynamically generates follow-up questions if your answer lacks depth or clarity.
3. **🛡️ Anti-Cheat System** - Detects tab switching and window blurring, penalizing your integrity score and terminating the session if repeated.
4. **📊 Resume vs. JD Match Analysis** - See a visual circular progress ring detailing your matched skills, missing skills, and experience gaps before you begin.
5. **⏭️ Question Skip Feature** - Skip questions you don't know (up to 2 times), incurring a slight penalty on your final score.
6. **📄 PDF Report Export** - Download a comprehensive, multi-page PDF report of your interview performance using `jspdf` and `html2canvas`.
7. **🔗 Shareable Report Link** - Copy a direct link to your interview results to share with peers or recruiters.
8. **✨ "Wow Factor" Landing Page** - A premium, modern UI with floating code snippets, typewriter effects, glass-morphism, and a detailed architecture diagram.
9. **📧 Email Result Delivery** - Send your detailed interview report directly to any email address via Nodemailer.
10. **🗄️ MongoDB Session Store** - Replaces the old in-memory map with a robust Mongoose database for reliable, scalable session persistence.
11. **🏗️ System Architecture Diagram** - Interactive UI visualization of the React client, Express API, MongoDB, and Gemini integration.
12. **📜 Local History Dashboard** - View all your past interviews, scores, and hiring verdicts in a unified dashboard using localStorage.

## 🛠️ Technology Stack

- **Frontend:** React, Vite, TailwindCSS, Framer Motion, Lucide Icons, html2canvas, jsPDF
- **Backend:** Node.js, Express, Mongoose (MongoDB), Nodemailer
- **AI Engine:** Google Gemini 2.5 Flash API
- **Database:** MongoDB (local or Atlas)

## 📦 Installation & Setup

### 1. Prerequisites
- Node.js (v18+ recommended)
- MongoDB running locally (default: `mongodb://127.0.0.1:27017/hack2hire`) or a MongoDB Atlas URI.
- A Google Gemini API Key

### 2. Backend Setup
\`\`\`bash
cd server
npm install
\`\`\`
Create a `.env` file in the `server` directory:
\`\`\`env
PORT=5000
GEMINI_API_KEY=your_gemini_api_key
MONGODB_URI=mongodb://127.0.0.1:27017/hack2hire
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
\`\`\`
Start the backend server:
\`\`\`bash
npm run dev
\`\`\`

### 3. Frontend Setup
\`\`\`bash
cd client
npm install
npm run dev
\`\`\`

## 🎮 How to Use
1. Visit the app on `http://localhost:5173`.
2. Upload your PDF resume and paste the target Job Description (JD).
3. Review your **JD Match Analysis** and **Interview Briefing**.
4. Start the interview. Use the **Microphone** to dictate answers, or type them.
5. Answer questions before the timer runs out. Beware of the **Anti-Cheat** system!
6. Once finished, view your detailed **Performance Report**, download it as a **PDF**, or email it.
7. Track your past interviews in the **History Dashboard**.

## 🏆 Hackathon Notes
This project was heavily upgraded to meet competition-winning standards, with a focus on UI/UX (Framer motion, glass-morphism), robust engineering (MongoDB migration, complex scoring logic), and advanced features (Voice input, dynamic AI follow-ups, strict integrity checks).

**Developed for the AI Hackathon.**

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Zap, Loader2, ArrowRight, CheckCircle2, TrendingUp, Cpu, Server, Database, BrainCircuit, Mic, FileText, Play } from 'lucide-react';

import ResumeDropzone from '../components/landing/ResumeDropzone';
import JDInput from '../components/landing/JDInput';
import { useSession } from '../context/SessionContext';
import { startSession } from '../api/interview';

// --- Typewriter Component ---
const Typewriter = ({ words, loop = true }) => {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [reverse, setReverse] = useState(false);

  useEffect(() => {
    if (index === words.length) return;

    if (
      subIndex === words[index].length + 1 &&
      !reverse
    ) {
      setTimeout(() => setReverse(true), 1500);
      return;
    }

    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (reverse ? -1 : 1));
    }, Math.max(reverse ? 50 : subIndex === words[index].length ? 1000 : 100, parseInt(Math.random() * 150)));

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse, words]);

  return (
    <span className="font-mono text-blue-400">
      {words[index]?.substring(0, subIndex)}
      <span className="typing-cursor inline-block w-[2px] h-[1em] bg-blue-500 align-middle ml-1"></span>
    </span>
  );
};

// --- CountUp Component ---
const CountUp = ({ end, duration = 2 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const step = end / (duration * 60); // 60fps
      const timer = setInterval(() => {
        start += step;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 1000 / 60);
      return () => clearInterval(timer);
    }
  }, [isInView, end, duration]);

  return <span ref={ref}>{count}</span>;
};

// --- Floating Code Snippets ---
const FloatingSnippets = () => {
  const snippets = [
    "function solve(n) {",
    "SELECT * FROM users;",
    "const dp = new Array(n);",
    "export default function App()",
    "while(left < right) {",
    "class Graph { constructor() {",
    "fetch('/api/data')",
    "flexbox { display: flex; }"
  ];

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {snippets.map((snippet, i) => (
        <div
          key={i}
          className="absolute text-gray-500/20 font-mono text-sm whitespace-nowrap animate-float-up"
          style={{
            left: `${Math.random() * 90}%`,
            bottom: '-10%',
            animationDelay: `${Math.random() * 10}s`,
            animationDuration: `${15 + Math.random() * 10}s`,
            fontSize: `${Math.max(12, Math.random() * 24)}px`
          }}
        >
          {snippet}
        </div>
      ))}
    </div>
  );
};

export default function Landing() {
  const navigate = useNavigate();
  const { setSession } = useSession();

  const [file, setFile] = useState(null);
  const [textMode, setTextMode] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [showArchitecture, setShowArchitecture] = useState(false);

  const hasResume = textMode ? resumeText.trim().length > 0 : file !== null;
  const hasJD = jd.trim().length > 0;
  const canSubmit = hasResume && hasJD && !loading;

  const handleFileSelect = (selected) => {
    setFile(selected);
  };

  const handleTextFallback = () => {
    setTextMode((prev) => !prev);
    setFile(null);
    setResumeText('');
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setLoading(true);

    const formData = new FormData();
    if (textMode) {
      formData.append('resume_text', resumeText.trim());
    } else {
      formData.append('resume', file);
    }
    formData.append('jd', jd.trim());

    try {
      const data = await startSession(formData);
      setSession(data);
      toast.success('Profile analyzed successfully!');
      navigate(`/briefing/${data.session_id}`);
    } catch (err) {
      const message =
        err?.response?.data?.error ?? err?.message ?? 'Failed to start session.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const phrases = [
    "Software Engineer",
    "Frontend Developer",
    "Data Scientist",
    "Product Manager",
    "Backend Engineer"
  ];

  return (
    <div className="relative min-h-screen bg-[#0a0a0f] text-white font-sans overflow-x-hidden selection:bg-blue-500/30">
      <FloatingSnippets />
      
      {/* ── Background Gradients ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 -left-40 w-[680px] h-[680px] rounded-full bg-blue-700/10 blur-[140px] animate-pulse" style={{ animationDuration: '7s' }} />
        <div className="absolute top-1/2 -right-48 w-[540px] h-[540px] rounded-full bg-purple-700/10 blur-[130px] animate-pulse" style={{ animationDuration: '9s', animationDelay: '2s' }} />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16 flex flex-col gap-24">
        
        {/* ── Hero Section ── */}
        <motion.section 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center flex flex-col items-center gap-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Zap className="w-3.5 h-3.5" /> Hack2Hire Version 2.0 is Live
          </div>
          
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight max-w-4xl">
            Are You <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400">Interview-Ready?</span>
          </h1>
          
          <div className="text-2xl md:text-3xl font-medium text-gray-300 h-10">
            Practice for <Typewriter words={phrases} />
          </div>
          
          <p className="text-lg text-gray-400 max-w-2xl leading-relaxed mt-4">
            Upload your resume, paste the job description, and face an adaptive AI interviewer that actually listens to your voice. Get brutally honest feedback before the real thing.
          </p>
        </motion.section>

        {/* ── Upload Form (Glassmorphism) ── */}
        <motion.section
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="w-full max-w-5xl mx-auto"
        >
          <div className="glass-card rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
            {/* Inner glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
            
            <div className="grid md:grid-cols-2 gap-6 relative z-10">
              <div className="bg-black/40 border border-white/5 rounded-2xl p-5 hover:border-blue-500/30 transition-colors">
                <ResumeDropzone
                  file={file}
                  textMode={textMode}
                  resumeText={resumeText}
                  onFileSelect={handleFileSelect}
                  onTextFallback={handleTextFallback}
                  onResumeTextChange={setResumeText}
                />
              </div>
              <div className="bg-black/40 border border-white/5 rounded-2xl p-5 hover:border-emerald-500/30 transition-colors flex flex-col h-full">
                <JDInput value={jd} onChange={setJd} />
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center">
              <motion.button
                onClick={handleSubmit}
                disabled={!canSubmit}
                whileHover={canSubmit ? { scale: 1.05 } : undefined}
                whileTap={canSubmit ? { scale: 0.95 } : undefined}
                className={`flex items-center gap-2 px-12 py-4 rounded-full text-lg font-bold transition-all shadow-[0_0_40px_rgba(59,130,246,0.3)] ${
                  canSubmit 
                    ? 'bg-white text-black hover:bg-gray-100 hover:shadow-[0_0_60px_rgba(59,130,246,0.5)]' 
                    : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                }`}
              >
                {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Preparing Interview...</> : <><Play className="w-5 h-5 fill-current" /> Start Interview</>}
              </motion.button>
              
              {!canSubmit && (
                <p className="mt-4 text-sm text-gray-500">
                  Upload your resume and job description to unlock the interview.
                </p>
              )}
            </div>
          </div>
        </motion.section>

        {/* ── Stats Bar ── */}
        <section className="border-y border-white/10 bg-black/30 py-10 w-screen relative left-1/2 -translate-x-1/2 flex justify-center backdrop-blur-md">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-24 text-center">
            <div>
              <div className="text-4xl font-bold text-white mb-1"><CountUp end={50000} />+</div>
              <div className="text-sm text-gray-400 uppercase tracking-widest">Questions Generated</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-1"><CountUp end={98} />%</div>
              <div className="text-sm text-gray-400 uppercase tracking-widest">Accuracy</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-white mb-1"><CountUp end={15} />k+</div>
              <div className="text-sm text-gray-400 uppercase tracking-widest">Interviews Taken</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-emerald-400 mb-1"><CountUp end={100} />%</div>
              <div className="text-sm text-gray-400 uppercase tracking-widest">Free for Hackathon</div>
            </div>
          </div>
        </section>

        {/* ── How It Works ── */}
        <section className="py-12">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold mb-4">How Hack2Hire Works</h3>
            <p className="text-gray-400">Your path to interview readiness in 3 simple steps.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-12 left-[15%] right-[15%] h-0.5 bg-gradient-to-r from-blue-500/0 via-blue-500/30 to-emerald-500/0 z-0 border-t-2 border-dashed border-blue-500/50" />
            
            {[
              { icon: FileText, title: "1. Provide Context", desc: "Upload your resume and target JD. Gemini analyzes your unique profile." },
              { icon: Mic, title: "2. Speak Your Answers", desc: "Use voice input to answer adaptive questions under strict time limits." },
              { icon: TrendingUp, title: "3. Get Scored", desc: "Receive a detailed PDF report with strengths, weaknesses, and a readiness score." }
            ].map((step, i) => (
              <div key={i} className="relative z-10 flex flex-col items-center text-center p-6 bg-gray-900/50 rounded-2xl border border-white/5 backdrop-blur-sm">
                <div className="w-20 h-20 rounded-full bg-blue-500/10 flex items-center justify-center mb-6 border border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                  <step.icon className="w-8 h-8 text-blue-400" />
                </div>
                <h4 className="text-xl font-bold mb-3">{step.title}</h4>
                <p className="text-gray-400 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Sample Questions Carousel ── */}
        <section className="py-12 max-w-4xl mx-auto w-full text-center">
          <h3 className="text-2xl font-bold mb-8">Adaptive Question Engine</h3>
          <div className="grid sm:grid-cols-2 gap-4 text-left">
            {[
              { q: "Explain how React's Virtual DOM works under the hood.", diff: "Easy", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20" },
              { q: "Design a scalable rate limiter for a public API.", diff: "Hard", color: "text-red-400 bg-red-400/10 border-red-400/20" },
              { q: "Tell me about a time you disagreed with your tech lead.", diff: "Behavioral", color: "text-purple-400 bg-purple-400/10 border-purple-400/20" },
              { q: "How would you optimize a slow SQL query with millions of rows?", diff: "Medium", color: "text-amber-400 bg-amber-400/10 border-amber-400/20" },
            ].map((item, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-5">
                <div className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold mb-3 border ${item.color}`}>
                  {item.diff}
                </div>
                <p className="text-gray-200 font-medium">"{item.q}"</p>
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* ── Architecture & Footer ── */}
      <footer className="mt-20 border-t border-white/10 bg-black pt-16 pb-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          
          <button 
            onClick={() => setShowArchitecture(!showArchitecture)}
            className="text-gray-400 hover:text-white transition-colors text-sm font-semibold uppercase tracking-widest mb-8 flex items-center justify-center gap-2 mx-auto"
          >
            <Server className="w-4 h-4" />
            {showArchitecture ? 'Hide Architecture' : 'View System Architecture'}
          </button>
          
          <AnimatePresence>
            {showArchitecture && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-16"
              >
                <div className="p-8 border border-white/10 rounded-2xl bg-gray-900/50 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/40">
                      <Cpu className="w-8 h-8 text-blue-400" />
                    </div>
                    <span className="text-sm font-semibold">React + Vite Client</span>
                  </div>
                  
                  <div className="hidden md:block w-16 h-0.5 border-t-2 border-dashed border-gray-600 relative">
                    <div className="absolute -right-2 -top-1.5 border-t-[6px] border-t-transparent border-l-[8px] border-l-gray-600 border-b-[6px] border-b-transparent"></div>
                  </div>
                  
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-16 h-16 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/40">
                      <Server className="w-8 h-8 text-emerald-400" />
                    </div>
                    <span className="text-sm font-semibold">Node + Express API</span>
                  </div>
                  
                  <div className="hidden md:block w-16 h-0.5 border-t-2 border-dashed border-gray-600 relative">
                    <div className="absolute -right-2 -top-1.5 border-t-[6px] border-t-transparent border-l-[8px] border-l-gray-600 border-b-[6px] border-b-transparent"></div>
                  </div>
                  
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center border border-purple-500/40">
                        <Database className="w-6 h-6 text-purple-400" />
                      </div>
                      <span className="text-sm font-semibold">MongoDB Store</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-orange-500/20 flex items-center justify-center border border-orange-500/40">
                        <BrainCircuit className="w-6 h-6 text-orange-400" />
                      </div>
                      <span className="text-sm font-semibold">Gemini 2.5 Flash</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-center gap-2 text-gray-500 text-sm">
            <Zap className="w-4 h-4 text-blue-500" />
            Powered by Google Gemini AI
          </div>
          <p className="mt-4 text-xs text-gray-600">
            Hack2Hire © {new Date().getFullYear()} — Built for the hackathon. No account required.
          </p>
        </div>
      </footer>
    </div>
  );
}

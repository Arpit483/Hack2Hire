import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SAMPLES = [
  {
    question: 'Explain the difference between var, let, and const in JavaScript.',
    difficulty: 'Easy',
    type: 'Conceptual',
  },
  {
    question:
      'Design a URL shortening service like bit.ly. Walk me through your system architecture and key tradeoffs.',
    difficulty: 'Hard',
    type: 'System Design',
  },
  {
    question:
      'Tell me about a time you had to refactor a large codebase under time pressure. What was your strategy?',
    difficulty: 'Medium',
    type: 'Behavioral',
  },
  {
    question:
      'What happens when you type a URL into your browser and press Enter? Be as detailed as possible.',
    difficulty: 'Medium',
    type: 'Technical',
  },
  {
    question:
      'Given a binary tree, write an algorithm to find the maximum path sum between any two nodes.',
    difficulty: 'Hard',
    type: 'Algorithms',
  },
];

const DIFFICULTY_STYLE = {
  Easy:   { bg: 'rgba(34,197,94,0.15)',  border: 'rgba(34,197,94,0.4)',  text: '#4ade80' },
  Medium: { bg: 'rgba(234,179,8,0.15)',  border: 'rgba(234,179,8,0.4)',  text: '#facc15' },
  Hard:   { bg: 'rgba(239,68,68,0.15)',  border: 'rgba(239,68,68,0.4)',  text: '#f87171' },
};

const TYPE_STYLE = {
  bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.3)', text: '#60a5fa',
};

const INTERVAL_MS = 3500;

export default function SampleQuestions() {
  const [current, setCurrent]   = useState(0);
  const [paused, setPaused]     = useState(false);

  // Auto-cycle — stops when hovered, resumes on mouse-leave
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SAMPLES.length);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused]);

  const q  = SAMPLES[current];
  const ds = DIFFICULTY_STYLE[q.difficulty];

  return (
    <section className="flex flex-col gap-8">
      {/* Section header */}
      <div className="text-center">
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest mb-2">
          Live Preview
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white">
          🎤 Sample Interview Questions
        </h2>
        <p className="text-sm text-gray-400 mt-2 max-w-md mx-auto">
          Real questions adapted to your resume
        </p>
      </div>

      {/* Question card */}
      <div
        className="relative rounded-2xl overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Animated gradient border via padding trick */}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            padding: '1px',
            background: 'linear-gradient(135deg, rgba(59,130,246,0.6), rgba(6,182,212,0.35), rgba(52,211,153,0.6))',
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />

        <div
          className="relative p-8 sm:p-10"
          style={{
            background: 'rgba(9,12,20,0.9)',
            backdropFilter: 'blur(14px)',
          }}
        >
          {/* Subtle corner glow */}
          <div
            className="absolute top-0 left-0 w-48 h-48 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 0% 0%, rgba(59,130,246,0.08) 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute bottom-0 right-0 w-48 h-48 pointer-events-none"
            style={{
              background: 'radial-gradient(circle at 100% 100%, rgba(52,211,153,0.06) 0%, transparent 70%)',
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -22 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col gap-5"
            >
              {/* Badges row */}
              <div className="flex items-center gap-3 flex-wrap">
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{ background: ds.bg, border: `1px solid ${ds.border}`, color: ds.text }}
                >
                  {q.difficulty}
                </span>
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full"
                  style={{
                    background: TYPE_STYLE.bg,
                    border: `1px solid ${TYPE_STYLE.border}`,
                    color: TYPE_STYLE.text,
                  }}
                >
                  {q.type}
                </span>
                <span className="text-xs text-gray-600 ml-auto italic hidden sm:inline">
                  Hover to pause
                </span>
              </div>

              {/* Question text */}
              <p className="text-lg sm:text-xl font-medium text-gray-100 leading-relaxed">
                &ldquo;{q.question}&rdquo;
              </p>

              {/* Awaiting indicator */}
              <div className="flex items-center gap-2 text-xs text-gray-600">
                <span
                  className="inline-block w-2 h-2 rounded-full bg-red-500"
                  style={{ animation: 'pulse 1.4s ease-in-out infinite' }}
                />
                Awaiting your response...
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Progress bar */}
          <div className="relative z-10 mt-6">
            <div
              className="h-[2px] w-full rounded-full overflow-hidden"
              style={{ background: 'rgba(55,65,81,0.5)' }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  className="h-full rounded-full"
                  style={{ background: 'linear-gradient(90deg, #3b82f6, #34d399)' }}
                  initial={{ width: '100%' }}
                  animate={{ width: '0%' }}
                  exit={{ width: '0%' }}
                  transition={{ duration: INTERVAL_MS / 1000, ease: 'linear' }}
                />
              </AnimatePresence>
            </div>
          </div>

          {/* Dot navigator */}
          <div className="relative z-10 flex justify-center gap-2 mt-5">
            {SAMPLES.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Question ${i + 1}`}
                onClick={() => setCurrent(i)}
                className="transition-all duration-300 rounded-full focus:outline-none"
                style={{
                  width: i === current ? '24px' : '8px',
                  height: '8px',
                  background: i === current
                    ? 'linear-gradient(90deg, #3b82f6, #34d399)'
                    : 'rgba(75,85,99,0.7)',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

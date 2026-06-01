import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

const RULES = [
  { text: '10 questions, starting easy \u2192 adaptive difficulty', warning: false },
  { text: 'Easy: 60s\u2003|\u2003Medium: 90s\u2003|\u2003Hard: 120s per question', warning: false },
  { text: 'Difficulty adapts: strong answers unlock harder questions', warning: false },
  { text: '3 consecutive weak answers (< 3.5/10) may end interview early', warning: true },
  { text: 'All 5 dimensions scored: accuracy, clarity, depth, relevance, speed', warning: false },
  { text: 'Full AI-powered report generated at the end', warning: false },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, x: -14 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

export default function InterviewRules() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-2xl p-6 flex flex-col gap-5"
    >
      <h3 className="text-base font-bold text-gray-100">What to Expect</h3>

      <motion.ol
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-3"
      >
        {RULES.map(({ text, warning }, i) => (
          <motion.li key={i} variants={itemVariants} className="flex items-start gap-3">
            <span
              className={[
                'shrink-0 w-5 h-5 rounded-full flex items-center justify-center',
                'text-[11px] font-bold mt-0.5 select-none',
                warning
                  ? 'bg-amber-500/20 text-amber-400'
                  : 'bg-blue-500/20 text-blue-400',
              ].join(' ')}
            >
              {i + 1}
            </span>
            <p
              className={`text-sm leading-snug ${
                warning ? 'text-amber-300 font-medium' : 'text-gray-300'
              }`}
            >
              {text}
            </p>
          </motion.li>
        ))}
      </motion.ol>

      {/* Early termination callout */}
      <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-500/10 border border-amber-500/25">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-300 leading-snug">
          Early termination may occur after 3 consecutive weak answers. Stay focused and
          answer thoroughly to keep the interview going.
        </p>
      </div>
    </motion.div>
  );
}

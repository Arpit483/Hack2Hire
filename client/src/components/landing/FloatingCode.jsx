import React from 'react';

/**
 * FloatingCode — subtle animated background of drifting code snippets.
 * Positions and timings are derived deterministically from the element index
 * so they are stable across renders and avoid hydration mismatches.
 *
 * Intentionally very low opacity (0.04–0.12) — this is background texture only.
 */

const SNIPPETS = [
  'const score = await ai.evaluate(answer)',
  "difficulty: 'hard'",
  'if (score > 7.5) upgradeDifficulty()',
  'resume.parse() → profile',
  'gemini.generateContent(prompt)',
  "session.status = 'IN_PROGRESS'",
  'weighted_score: 8.5/10',
  'adaptive.algorithm.next()',
  'interview.start()',
  'const readiness = calculate(history)',
  'await embeddings.similarity(jd, resume)',
  'feedback.strengths.push(point)',
  "model: 'gemini-2.5-flash'",
  'score.technical += delta',
  'context.window = 1_000_000',
  'question.difficulty++',
  'const gap = expected - actual',
  'session.questions.length === 10',
  'resume.skills.map(assess)',
  'interview.complete → report',
];

// Color palette — blue, emerald, purple, cyan — all at very low opacity
const COLORS = [
  'rgba(96,165,250,0.5)',   // blue-400
  'rgba(52,211,153,0.45)',  // emerald-400
  'rgba(167,139,250,0.4)',  // purple-400
  'rgba(34,211,238,0.45)',  // cyan-400
];

// Deterministic pseudo-random helpers based on index
const det = (i, prime, mod) => (i * prime) % mod;

export default function FloatingCode() {
  return (
    <>
      {/* Single keyframe injection — safe to repeat; browsers deduplicate identical names */}
      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(100vh); opacity: 0; }
          6%   { opacity: 1; }
          88%  { opacity: 1; }
          100% { transform: translateY(-140px); opacity: 0; }
        }
      `}</style>

      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          userSelect: 'none',
          overflow: 'hidden',
          zIndex: 0,
        }}
      >
        {SNIPPETS.map((snippet, i) => {
          const left      = 5 + det(i, 397, 86);                 // 5 % – 90 %
          const duration  = 15 + det(i, 7, 21);                  // 15 s – 35 s
          const delay     = det(i, 13, 21);                      // 0 s – 20 s
          const opacity   = (4 + det(i, 17, 9)) / 100;          // 0.04 – 0.12
          const fontSize  = 10 + det(i, 3, 4);                  // 10 px – 13 px
          const color     = COLORS[i % COLORS.length];

          return (
            <code
              key={i}
              style={{
                position: 'absolute',
                left: `${left}%`,
                bottom: '-60px',
                fontSize: `${fontSize}px`,
                fontFamily: 'ui-monospace, "Cascadia Code", "Fira Mono", monospace',
                color,
                opacity,
                whiteSpace: 'nowrap',
                animation: `floatUp ${duration}s linear ${delay}s infinite`,
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            >
              {snippet}
            </code>
          );
        })}
      </div>
    </>
  );
}

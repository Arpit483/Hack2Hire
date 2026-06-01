import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const STATS = [
  { value: 10,  label: 'Questions / Session', suffix: '',     icon: '❓' },
  { value: 5,   label: 'Scoring Dimensions',  suffix: '',     icon: '📊' },
  { value: 100, label: 'Readiness Score',      suffix: '/100', icon: '🎯' },
  { value: 3,   label: 'Difficulty Levels',    suffix: '',     icon: '⚡' },
];

/** Eased count-up from 0 → target over `duration` ms, using requestAnimationFrame. */
function useCountUp(target, duration = 1500, active = false) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    let rafId;
    let startTime = null;

    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed  = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out: fast start, smooth landing
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, active]);

  return value;
}

function StatItem({ stat, active }) {
  const count = useCountUp(stat.value, 1500, active);

  return (
    <div className="flex flex-col items-center gap-1.5 px-6 py-5 flex-1 min-w-[120px]">
      <span className="text-2xl leading-none mb-0.5">{stat.icon}</span>
      <div
        className="text-3xl sm:text-4xl font-extrabold tabular-nums bg-clip-text text-transparent"
        style={{ backgroundImage: 'linear-gradient(135deg, #60a5fa, #22d3ee, #34d399)' }}
      >
        {count}
        {stat.suffix}
      </div>
      <div className="text-xs text-gray-400 text-center leading-tight max-w-[100px]">
        {stat.label}
      </div>
    </div>
  );
}

export default function StatsBar() {
  const [active, setActive] = useState(false);
  const containerRef = useRef(null);

  // Trigger count-up only once when the bar scrolls into view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, rgba(17,24,39,0.85) 0%, rgba(9,12,20,0.95) 100%)',
        border: '1px solid rgba(59,130,246,0.2)',
        backdropFilter: 'blur(14px)',
      }}
    >
      {/* Gradient top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: 'linear-gradient(90deg, #3b82f6, #06b6d4, #34d399, #06b6d4, #3b82f6)' }}
      />

      {/* Bottom subtle glow */}
      <div
        className="absolute bottom-0 left-1/4 right-1/4 h-[1px] opacity-30"
        style={{ background: 'linear-gradient(90deg, transparent, #34d399, transparent)' }}
      />

      <div className="flex flex-wrap justify-around items-stretch">
        {STATS.map((stat, i) => (
          <React.Fragment key={stat.label}>
            <StatItem stat={stat} active={active} />
            {i < STATS.length - 1 && (
              <div
                className="hidden sm:block w-px self-stretch my-5"
                style={{ background: 'rgba(55,65,81,0.5)' }}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </motion.div>
  );
}

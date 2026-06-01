import React, { useState, useEffect, useRef } from 'react';

/**
 * TypingEffect — typewriter animation that cycles through phrases indefinitely.
 *
 * Props:
 *   phrases     — array of strings to cycle through
 *   speed       — ms per character while typing (default 60)
 *   deleteSpeed — ms per character while deleting (default 30)
 *   pause       — ms to hold the completed phrase before deleting (default 1800)
 */
export default function TypingEffect({
  phrases = [],
  speed = 60,
  deleteSpeed = 30,
  pause = 1800,
}) {
  const [displayed, setDisplayed] = useState('');

  // All mutable animation state lives in a ref so setTimeout callbacks
  // always read current values without causing re-renders.
  const stateRef = useRef({ idx: 0, pos: 0, deleting: false });
  const timerRef = useRef(null);

  useEffect(() => {
    if (!phrases.length) return;

    function tick() {
      const s = stateRef.current;
      const phrase = phrases[s.idx];

      if (!s.deleting) {
        // ── Typing forward ──
        if (s.pos < phrase.length) {
          s.pos++;
          setDisplayed(phrase.slice(0, s.pos));
          timerRef.current = setTimeout(tick, speed);
        } else {
          // Fully typed — pause, then start deleting
          timerRef.current = setTimeout(() => {
            s.deleting = true;
            tick();
          }, pause);
        }
      } else {
        // ── Deleting ──
        if (s.pos > 0) {
          s.pos--;
          setDisplayed(phrase.slice(0, s.pos));
          timerRef.current = setTimeout(tick, deleteSpeed);
        } else {
          // Fully deleted — advance to next phrase
          s.deleting = false;
          s.idx = (s.idx + 1) % phrases.length;
          timerRef.current = setTimeout(tick, speed);
        }
      }
    }

    timerRef.current = setTimeout(tick, speed);
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentionally empty — phrases/speed/pause are treated as stable

  return (
    <span className="font-mono text-blue-400">
      {displayed}
      <span className="text-cyan-400 animate-pulse select-none">|</span>
    </span>
  );
}

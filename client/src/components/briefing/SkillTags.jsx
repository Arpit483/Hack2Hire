import React from 'react';
import { motion } from 'framer-motion';

const COLOR_PALETTE = [
  'bg-blue-500/15 text-blue-300 border border-blue-500/30',
  'bg-purple-500/15 text-purple-300 border border-purple-500/30',
  'bg-green-500/15 text-green-300 border border-green-500/30',
  'bg-yellow-500/15 text-yellow-300 border border-yellow-500/30',
  'bg-pink-500/15 text-pink-300 border border-pink-500/30',
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const tagVariants = {
  hidden: { opacity: 0, scale: 0.78, y: 6 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 320, damping: 22 },
  },
};

export default function SkillTags({ skills = [] }) {
  if (!skills.length) return null;

  return (
    <div>
      <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Skills</h4>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex flex-wrap gap-2"
      >
        {skills.map((skill, i) => (
          <motion.span
            key={skill}
            variants={tagVariants}
            className={`rounded-full px-3 py-1 text-sm font-medium ${COLOR_PALETTE[i % COLOR_PALETTE.length]}`}
          >
            {skill}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}

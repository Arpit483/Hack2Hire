import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Timer, BarChart3, MessageSquare } from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    title: 'Adaptive AI',
    desc: 'Questions adapt to your performance in real-time',
  },
  {
    icon: Timer,
    title: 'Strict Timing',
    desc: 'Per-question time limits like real interviews',
  },
  {
    icon: BarChart3,
    title: 'Deep Scoring',
    desc: '5-dimensional scoring: accuracy, clarity, depth, relevance, time',
  },
  {
    icon: MessageSquare,
    title: 'Smart Feedback',
    desc: 'Actionable post-interview improvement roadmap',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.05 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 28, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function FeatureCards() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {FEATURES.map(({ icon: Icon, title, desc }) => (
        <motion.div
          key={title}
          variants={cardVariants}
          whileHover={{ scale: 1.04, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
          className="group flex flex-col gap-4 p-5 rounded-xl bg-gray-900/60 border border-gray-800
                     hover:border-blue-500/60 cursor-default transition-colors duration-200"
        >
          <div
            className="w-10 h-10 flex items-center justify-center rounded-full
                          bg-blue-500/15 group-hover:bg-blue-500/25 transition-colors duration-200"
          >
            <Icon className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-100 mb-1">{title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
          </div>
        </motion.div>
      ))}
    </motion.div>
  );
}

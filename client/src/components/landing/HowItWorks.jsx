import React from 'react';
import { motion } from 'framer-motion';

const STEPS = [
  {
    number: 1,
    icon: '📄',
    title: 'Upload Your Materials',
    description:
      'Drop your resume PDF and paste the job description. Our AI extracts your skills and experience to build a tailored candidate profile.',
    gradientFrom: '#3b82f6',
    gradientTo: '#06b6d4',
    glow: 'rgba(59,130,246,0.12)',
    glowHover: 'rgba(59,130,246,0.2)',
  },
  {
    number: 2,
    icon: '🎙️',
    title: 'Face the AI Interviewer',
    description:
      'Answer adaptive questions with voice or text. Difficulty adjusts in real-time based on your performance, just like a real technical interview.',
    gradientFrom: '#06b6d4',
    gradientTo: '#6366f1',
    glow: 'rgba(6,182,212,0.12)',
    glowHover: 'rgba(6,182,212,0.2)',
  },
  {
    number: 3,
    icon: '📊',
    title: 'Get Your Readiness Report',
    description:
      'Receive a comprehensive score with skill breakdown, strengths, weaknesses, and actionable feedback to close every gap before the real thing.',
    gradientFrom: '#34d399',
    gradientTo: '#06b6d4',
    glow: 'rgba(52,211,153,0.12)',
    glowHover: 'rgba(52,211,153,0.2)',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.2 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function HowItWorks() {
  return (
    <section className="flex flex-col gap-10">
      {/* Section header */}
      <div className="text-center">
        <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest mb-2">
          Simple Process
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-white">How It Works</h2>
        <p className="text-sm text-gray-400 mt-2 max-w-md mx-auto leading-relaxed">
          Three steps to know exactly where you stand before the real interview.
        </p>
      </div>

      {/* Cards grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="grid md:grid-cols-3 gap-6 relative"
      >
        {/* Desktop connector line */}
        <div
          className="absolute hidden md:block"
          style={{
            top: '58px',
            left: 'calc(33.33% - 12px)',
            right: 'calc(33.33% - 12px)',
            height: '1px',
            background:
              'linear-gradient(90deg, rgba(59,130,246,0.5), rgba(6,182,212,0.5), rgba(52,211,153,0.5))',
          }}
        />
        {/* Animated pulse dots on the connector */}
        {[0, 1].map((i) => (
          <motion.div
            key={i}
            className="absolute hidden md:block w-2 h-2 rounded-full"
            style={{
              top: '53px',
              left: i === 0 ? 'calc(33.33% + 24px)' : 'calc(66.66% - 40px)',
              background: i === 0 ? '#06b6d4' : '#34d399',
              boxShadow: `0 0 8px ${i === 0 ? '#06b6d4' : '#34d399'}`,
            }}
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.85, 1.15, 0.85] }}
            transition={{ repeat: Infinity, duration: 1.8, delay: i * 0.6 }}
          />
        ))}

        {STEPS.map((step) => (
          <motion.div
            key={step.number}
            variants={cardVariants}
            className="group relative flex flex-col items-center text-center gap-5 p-7 rounded-2xl cursor-default"
            style={{
              background: 'rgba(15,20,35,0.7)',
              border: '1px solid rgba(55,65,81,0.55)',
              backdropFilter: 'blur(10px)',
              transition: 'box-shadow 0.35s ease, border-color 0.35s ease',
            }}
            whileHover={{
              borderColor: `${step.gradientFrom}55`,
              boxShadow: `0 0 32px ${step.glow}`,
            }}
          >
            {/* Radial glow on hover */}
            <div
              className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at 50% 0%, ${step.glowHover} 0%, transparent 70%)`,
              }}
            />

            {/* Step badge */}
            <div
              className="relative z-10 w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0"
              style={{
                background: `linear-gradient(135deg, ${step.gradientFrom}, ${step.gradientTo})`,
                boxShadow: `0 0 20px ${step.glow}, 0 4px 12px rgba(0,0,0,0.4)`,
              }}
            >
              {step.number}
            </div>

            {/* Icon */}
            <motion.div
              className="relative z-10 text-4xl"
              whileHover={{ scale: 1.15 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            >
              {step.icon}
            </motion.div>

            {/* Text */}
            <div className="relative z-10 flex flex-col gap-2">
              <h3 className="text-base font-bold text-white">{step.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{step.description}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

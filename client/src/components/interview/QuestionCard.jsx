import { motion } from 'framer-motion';
import { Code2, Lightbulb, Users, GitBranch } from 'lucide-react';
import DifficultyBadge from './DifficultyBadge';

const TYPE_ICONS = {
  technical: Code2,
  conceptual: Lightbulb,
  behavioral: Users,
  scenario: GitBranch,
};

export default function QuestionCard({ question, topic, type, difficulty, questionNumber }) {
  const Icon = TYPE_ICONS[(type || '').toLowerCase()] ?? Lightbulb;
  const typeLabel = type ? type.charAt(0).toUpperCase() + type.slice(1) : 'General';

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="bg-gray-900 border border-gray-700 rounded-2xl p-6"
    >
      {/* Top meta row */}
      <div className="flex flex-wrap items-center gap-2.5 mb-5">
        <span className="text-xs font-semibold text-gray-500 tabular-nums">
          Q{questionNumber}
        </span>

        <DifficultyBadge difficulty={difficulty} />

        {topic && (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
            {topic}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1.5 text-gray-500">
          <Icon size={14} strokeWidth={2} />
          <span className="text-xs">{typeLabel}</span>
        </div>
      </div>

      {/* Question text */}
      <p className="text-xl font-medium text-white leading-relaxed">{question}</p>
    </motion.div>
  );
}

import { motion } from 'framer-motion';

const PRIORITY_STYLES = {
  High: 'bg-red-500/15 text-red-400 border-red-500/30',
  Medium: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Low: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
};

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export default function FeedbackCards({ actionableFeedback }) {
  if (!actionableFeedback?.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">
        No actionable feedback available.
      </p>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {actionableFeedback.map((item, idx) => (
        <motion.div
          key={idx}
          variants={cardVariants}
          whileHover={{ scale: 1.02, borderColor: 'rgba(99,102,241,0.5)' }}
          className="bg-gray-900 border border-gray-700 rounded-2xl p-5 flex flex-col gap-3
            transition-colors cursor-default"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <h4 className="text-sm font-semibold text-white leading-snug">{item.area}</h4>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border flex-shrink-0
                ${PRIORITY_STYLES[item.priority] ?? PRIORITY_STYLES.Low}`}
            >
              {item.priority}
            </span>
          </div>

          {/* Action */}
          <p className="text-sm text-gray-400 leading-relaxed flex-1">{item.action}</p>
        </motion.div>
      ))}
    </motion.div>
  );
}

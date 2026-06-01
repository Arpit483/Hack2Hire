import { motion } from 'framer-motion';
import DifficultyBadge from './DifficultyBadge';

function scoreColor(score) {
  if (score >= 7) return 'bg-green-500';
  if (score >= 5) return 'bg-yellow-500';
  return 'bg-red-500';
}

function scoreTextColor(score) {
  if (score >= 7) return 'text-green-400';
  if (score >= 5) return 'text-yellow-400';
  return 'text-red-400';
}

export default function LiveScoreSidebar({ history, consecutiveWeak }) {
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-4">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
        Live Scores
      </h3>

      {history.length === 0 ? (
        <p className="text-xs text-gray-600 text-center py-6">
          Answers will appear here
        </p>
      ) : (
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {history.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-semibold text-gray-500 flex-shrink-0">
                    Q{idx + 1}
                  </span>
                  <DifficultyBadge difficulty={item.difficulty} />
                </div>
                <span
                  className={`text-xs font-bold flex-shrink-0 tabular-nums ${scoreTextColor(
                    item.weighted_score
                  )}`}
                >
                  {item.weighted_score.toFixed(1)}/10
                </span>
              </div>

              <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${scoreColor(item.weighted_score)}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${(item.weighted_score / 10) * 100}%` }}
                  transition={{ duration: 0.7, ease: 'easeOut', delay: 0.1 }}
                />
              </div>

              {item.timed_out && (
                <span className="text-xs text-gray-600 italic">Timed out</span>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Streak status */}
      {history.length > 0 && (
        <div className="mt-4 pt-3 border-t border-gray-800">
          {consecutiveWeak > 0 ? (
            <div className="flex items-center gap-2 text-xs text-amber-400">
              <span>⚠</span>
              <span>
                {consecutiveWeak} weak answer{consecutiveWeak !== 1 ? 's' : ''} in a row
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-green-400">
              <span>✓</span>
              <span>On track</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

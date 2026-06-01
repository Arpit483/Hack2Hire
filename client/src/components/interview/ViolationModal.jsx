import { motion, AnimatePresence } from 'framer-motion';

// Shown when integrity violations reach 3.
// Props: isOpen (bool), violationsCount (number), onContinue (fn), onEndInterview (fn)
export default function ViolationModal({
  isOpen,
  violationsCount,
  onContinue,
  onEndInterview,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="violation-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <motion.div
            key="violation-card"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="bg-gray-900 border border-amber-500/30 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl"
          >
            {/* Icon */}
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <span className="text-3xl" role="img" aria-label="Warning">⚠️</span>
              </div>
            </div>

            <h2 className="text-xl font-bold text-white mb-3">
              Interview Integrity Warning
            </h2>

            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              You have switched tabs or copied content{' '}
              <span className="text-amber-400 font-semibold">
                {violationsCount}
              </span>{' '}
              {violationsCount === 1 ? 'time' : 'times'}. This is flagged in
              your final report. You can continue with a penalty or end the
              interview now.
            </p>

            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={onContinue}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                  bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40
                  text-amber-300 font-semibold text-sm transition-all active:scale-95"
              >
                Continue (Penalized)
              </button>

              <button
                type="button"
                onClick={onEndInterview}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl
                  bg-red-600 hover:bg-red-500 active:scale-95
                  text-white font-semibold text-sm transition-all"
              >
                End Interview
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

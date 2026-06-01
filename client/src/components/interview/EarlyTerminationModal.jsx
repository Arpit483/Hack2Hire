import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ArrowRight } from 'lucide-react';

export default function EarlyTerminationModal({ isOpen, reason, onViewResults }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <motion.div
            key="modal-card"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="bg-gray-900 border border-red-500/30 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl"
          >
            {/* Icon */}
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                <AlertTriangle className="text-red-400" size={30} strokeWidth={1.5} />
              </div>
            </div>

            <h2 className="text-xl font-bold text-white mb-3">
              Interview Ended Early
            </h2>

            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              {reason ||
                'The interview was terminated due to consistently low performance scores.'}
            </p>

            <button
              onClick={onViewResults}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl
                bg-blue-600 hover:bg-blue-500 active:scale-95
                text-white font-semibold text-sm transition-all"
            >
              View Results
              <ArrowRight size={16} />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

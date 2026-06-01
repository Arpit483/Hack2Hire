import React from 'react';
import { motion } from 'framer-motion';

const MAX_CHARS = 5000;

export default function JDInput({ value, onChange }) {
  const count = value.length;
  const isNearLimit = count > 4500;

  const handleChange = (e) => {
    if (e.target.value.length <= MAX_CHARS) {
      onChange(e.target.value);
    }
  };

  return (
    <div className="flex flex-col gap-2 h-full">
      <div>
        <label className="block text-sm font-semibold text-gray-200">Job Description</label>
        <p className="text-xs text-gray-500 mt-0.5">Paste the full JD for tailored questions</p>
      </div>

      <div className="relative flex-1">
        <textarea
          value={value}
          onChange={handleChange}
          placeholder="Paste the job description here..."
          style={{ resize: 'vertical', minHeight: '200px' }}
          className="w-full h-full px-4 py-3 pb-8 bg-gray-900 border-2 border-gray-700 rounded-xl
                     text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500
                     transition-colors leading-relaxed"
        />

        {/* Character counter — anchored to bottom-right of textarea */}
        <div className="absolute bottom-3 right-3 pointer-events-none">
          <motion.span
            animate={{ color: isNearLimit ? '#ef4444' : '#6b7280' }}
            transition={{ duration: 0.25 }}
            className="text-xs font-mono tabular-nums"
          >
            {count.toLocaleString()} / {MAX_CHARS.toLocaleString()}
          </motion.span>
        </div>
      </div>
    </div>
  );
}

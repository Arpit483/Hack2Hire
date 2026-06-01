import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Upload, X, FileText, AlignLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ResumeDropzone({
  onFileSelect,
  onTextFallback,
  file,
  textMode,
  resumeText,
  onResumeTextChange,
}) {
  const onDrop = useCallback(
    (accepted, rejected) => {
      if (rejected.length > 0) {
        const code = rejected[0].errors[0]?.code;
        if (code === 'file-too-large') {
          toast.error('File exceeds the 10 MB limit.');
        } else if (code === 'file-invalid-type') {
          toast.error('Only PDF files are accepted.');
        } else {
          toast.error(rejected[0].errors[0]?.message ?? 'File rejected.');
        }
        return;
      }
      if (accepted.length > 0) onFileSelect(accepted[0]);
    },
    [onFileSelect],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: MAX_SIZE,
    disabled: textMode,
  });

  return (
    <div className="flex flex-col gap-3">
      {/* Label row */}
      <div className="flex items-start justify-between">
        <div>
          <label className="block text-sm font-semibold text-gray-200">Resume</label>
          <p className="text-xs text-gray-500 mt-0.5">Upload a PDF or paste plain text</p>
        </div>
        <button
          type="button"
          onClick={onTextFallback}
          className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors shrink-0 mt-0.5"
        >
          <AlignLeft className="w-3.5 h-3.5" />
          {textMode ? 'Upload PDF instead' : 'Paste as text instead'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {!textMode ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {file ? (
              /* ── File selected state ── */
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-between gap-3 p-4 bg-gray-900 rounded-xl border-2 border-green-600/50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-200 truncate">{file.name}</p>
                    <p className="text-xs text-gray-500">{formatBytes(file.size)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onFileSelect(null)}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-400 transition-colors shrink-0"
                >
                  <X className="w-4 h-4" />
                  Remove
                </button>
              </motion.div>
            ) : (
              /* ── Empty drop zone ── */
              <motion.div
                {...getRootProps()}
                whileHover={{ scale: 1.005 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                className={[
                  'flex flex-col items-center justify-center gap-3 p-8 rounded-xl border-2 border-dashed',
                  'cursor-pointer transition-colors duration-200 min-h-[180px]',
                  isDragActive
                    ? 'border-blue-400 bg-blue-950/20'
                    : 'border-gray-700 bg-gray-900 hover:border-blue-500 hover:bg-gray-900/80',
                ].join(' ')}
              >
                <input {...getInputProps()} />
                <motion.div
                  animate={{ y: isDragActive ? -6 : 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className={`p-3 rounded-full transition-colors ${
                    isDragActive ? 'bg-blue-500/20' : 'bg-gray-800'
                  }`}
                >
                  <Upload
                    className={`w-6 h-6 transition-colors ${
                      isDragActive ? 'text-blue-400' : 'text-gray-400'
                    }`}
                  />
                </motion.div>
                <div className="text-center select-none">
                  <p
                    className={`text-sm font-medium transition-colors ${
                      isDragActive ? 'text-blue-300' : 'text-gray-300'
                    }`}
                  >
                    {isDragActive ? 'Drop your PDF here' : 'Drag & drop your resume'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    or{' '}
                    <span className="text-blue-400 group-hover:underline">browse files</span>
                    {' · '}PDF only · max 10 MB
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        ) : (
          /* ── Text paste mode ── */
          <motion.div
            key="textarea"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="relative"
          >
            <FileText className="absolute left-3 top-3.5 w-4 h-4 text-gray-500 pointer-events-none z-10" />
            <textarea
              value={resumeText}
              onChange={(e) => onResumeTextChange(e.target.value)}
              placeholder="Paste your resume text here..."
              className="w-full pl-9 pr-4 py-3 bg-gray-900 border-2 border-gray-700 rounded-xl text-sm
                         text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500
                         transition-colors resize-y min-h-[180px] leading-relaxed"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

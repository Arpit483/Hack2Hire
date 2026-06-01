import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Zap, Loader2, ArrowRight } from 'lucide-react';

import ResumeDropzone from '../components/landing/ResumeDropzone';
import JDInput from '../components/landing/JDInput';
import FeatureCards from '../components/landing/FeatureCards';
import { useSession } from '../context/SessionContext';
import { startSession } from '../api/interview';

export default function Landing() {
  const navigate = useNavigate();
  const { setSession } = useSession();

  const [file, setFile] = useState(null);
  const [textMode, setTextMode] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);

  const hasResume = textMode ? resumeText.trim().length > 0 : file !== null;
  const hasJD = jd.trim().length > 0;
  const canSubmit = hasResume && hasJD && !loading;

  const handleFileSelect = (selected) => {
    setFile(selected);
  };

  const handleTextFallback = () => {
    setTextMode((prev) => !prev);
    setFile(null);
    setResumeText('');
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setLoading(true);

    const formData = new FormData();
    if (textMode) {
      formData.append('resume_text', resumeText.trim());
    } else {
      formData.append('resume', file);
    }
    formData.append('jd', jd.trim());

    try {
      const data = await startSession(formData);
      setSession(data);
      toast.success('Profile analyzed successfully!');
      navigate(`/briefing/${data.session_id}`);
    } catch (err) {
      const message =
        err?.response?.data?.error ?? err?.message ?? 'Failed to start session.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0a0a0f] overflow-x-hidden">
      {/* ── Animated mesh gradient background ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <div
          className="absolute -top-40 -left-40 w-[680px] h-[680px] rounded-full
                     bg-blue-700/10 blur-[140px] animate-pulse"
          style={{ animationDuration: '7s' }}
        />
        <div
          className="absolute top-1/2 -right-48 w-[540px] h-[540px] rounded-full
                     bg-purple-700/10 blur-[130px] animate-pulse"
          style={{ animationDuration: '9s', animationDelay: '2s' }}
        />
        <div
          className="absolute -bottom-24 left-1/3 w-[460px] h-[460px] rounded-full
                     bg-indigo-900/15 blur-[120px] animate-pulse"
          style={{ animationDuration: '11s', animationDelay: '1s' }}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-16 flex flex-col gap-16">
        {/* ── Hero ── */}
        <motion.section
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="text-center flex flex-col items-center gap-5"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                       bg-blue-500/10 border border-blue-500/20
                       text-blue-400 text-xs font-semibold uppercase tracking-wider"
          >
            <Zap className="w-3.5 h-3.5" />
            AI-Powered Mock Interviews
          </motion.div>

          {/* Wordmark */}
          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-tight">
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              Hack2Hire
            </span>
          </h1>

          <h2 className="text-2xl sm:text-3xl font-bold text-gray-100 leading-snug">
            Interview Like It&apos;s Real
          </h2>

          <p className="text-base text-gray-400 max-w-xl leading-relaxed">
            AI-powered mock interviews tailored to your resume and the exact job you&apos;re
            targeting. Adaptive difficulty, strict timing, and deep scoring—just like the
            real thing.
          </p>
        </motion.section>

        {/* ── Upload form ── */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="flex flex-col gap-6"
        >
          {/* Two-column inputs */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-gray-900/40 border border-gray-800/70 rounded-2xl p-6 backdrop-blur-sm">
              <ResumeDropzone
                file={file}
                textMode={textMode}
                resumeText={resumeText}
                onFileSelect={handleFileSelect}
                onTextFallback={handleTextFallback}
                onResumeTextChange={setResumeText}
              />
            </div>
            <div className="bg-gray-900/40 border border-gray-800/70 rounded-2xl p-6 backdrop-blur-sm flex flex-col">
              <JDInput value={jd} onChange={setJd} />
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-col items-center gap-2">
            <motion.button
              type="button"
              onClick={handleSubmit}
              disabled={!canSubmit}
              whileHover={canSubmit ? { scale: 1.035 } : undefined}
              whileTap={canSubmit ? { scale: 0.965 } : undefined}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
              className={[
                'flex items-center gap-2.5 px-10 py-3.5 rounded-xl text-base font-semibold',
                'transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                canSubmit
                  ? 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white shadow-lg shadow-blue-700/25'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed',
              ].join(' ')}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing&hellip;
                </>
              ) : (
                <>
                  <Zap className="w-5 h-5" />
                  Analyze &amp; Start
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>

            {/* Inline hint */}
            {(!hasResume || !hasJD) && (
              <p className="text-xs text-gray-600">
                {!hasResume && !hasJD
                  ? 'Upload a resume and paste a job description to continue'
                  : !hasResume
                  ? 'Upload a resume or paste text to continue'
                  : 'Paste a job description to continue'}
              </p>
            )}
          </div>
        </motion.section>

        {/* ── Feature cards ── */}
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest text-center mb-5">
            Why Hack2Hire
          </p>
          <FeatureCards />
        </motion.section>

        {/* Footer hint */}
        <p className="text-center text-xs text-gray-700 pb-4">
          No account needed &mdash; just upload and go.
        </p>
      </div>
    </div>
  );
}

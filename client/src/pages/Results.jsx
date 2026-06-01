import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { RotateCcw, Download, Plus, AlertCircle, Share2, Mail, X, Check } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

import { useSession } from '../context/SessionContext';
import { getReport, sendEmail } from '../api/session';

import ReadinessGauge from '../components/results/ReadinessGauge';
import VerdictCard from '../components/results/VerdictCard';
import PerformanceTrendChart from '../components/results/PerformanceTrendChart';
import SkillBreakdownChart from '../components/results/SkillBreakdownChart';
import StrengthsWeaknesses from '../components/results/StrengthsWeaknesses';
import FeedbackCards from '../components/results/FeedbackCards';
import QuestionHistoryTable from '../components/results/QuestionHistoryTable';

// Framer Motion helpers
const sectionVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut', delay: i * 0.1 },
  }),
};

function Section({ title, children, index, className = '' }) {
  return (
    <motion.section
      custom={index}
      variants={sectionVariants}
      initial="hidden"
      animate="visible"
      className={`space-y-5 ${className}`}
    >
      {title && (
        <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
      )}
      {children}
    </motion.section>
  );
}

// ─── Loading skeleton ────────────────────────────────────────────────────────
function LoadingState() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex flex-col items-center justify-center gap-10 p-8">
      <div className="text-center space-y-4">
        {/* Spinner */}
        <div className="relative w-24 h-24 mx-auto">
          <div className="absolute inset-0 rounded-full border-4 border-blue-500/15" />
          <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
          <div className="absolute inset-3 rounded-full bg-blue-500/10 animate-pulse" />
        </div>
        <p className="text-lg font-semibold text-white">Generating your report…</p>
        <p className="text-sm text-gray-500">
          Our AI is analysing your interview performance
        </p>
      </div>

      {/* Skeleton cards */}
      <div className="w-full max-w-2xl space-y-4">
        {[80, 60, 72].map((w, i) => (
          <div key={i} className="bg-gray-900 rounded-2xl p-6 animate-pulse">
            <div className="h-3.5 bg-gray-800 rounded-full mb-4" style={{ width: `${w}%` }} />
            <div className="h-3 bg-gray-800 rounded-full mb-2 w-full" />
            <div className="h-3 bg-gray-800 rounded-full" style={{ width: '65%' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Error state ─────────────────────────────────────────────────────────────
function ErrorState({ message, onRetry, onHome }) {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-8">
      <div className="text-center space-y-5 max-w-sm">
        <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto">
          <AlertCircle className="text-red-400" size={26} />
        </div>
        <div>
          <p className="text-white font-semibold mb-1">Failed to load report</p>
          <p className="text-gray-400 text-sm">{message}</p>
        </div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500
              text-white text-sm font-medium rounded-xl transition-colors"
          >
            <RotateCcw size={14} />
            Retry
          </button>
          <button
            onClick={onHome}
            className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300
              text-sm font-medium rounded-xl transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Results() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { session, clearSession } = useSession();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [report, setReport] = useState(null);

  // Modals / Loading states
  const [downloading, setDownloading] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [email, setEmail] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await getReport(sessionId);
      setReport(data);
    } catch (err) {
      const status = err?.status ?? 0;

      if (status === 400) {
        // Interview not yet finished — send back to interview
        toast.error('Interview is not yet complete.');
        navigate(`/interview/${sessionId}`, { replace: true });
        return;
      }
      if (status === 404) {
        toast.error('Session not found.');
        navigate('/', { replace: true });
        return;
      }

      setError(err?.message ?? 'Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  useEffect(() => {
    if (report) {
      try {
        const historyItem = {
          session_id: sessionId,
          date: report.ended_at || Date.now(),
          role: report.extracted_profile?.target_role || report.extracted_profile?.role || "Candidate",
          score: report.readiness_score,
          category: report.category,
          status: report.status
        };
        
        const localHistory = JSON.parse(localStorage.getItem('hack2hire_history') || '[]');
        const existingIdx = localHistory.findIndex(h => h.session_id === sessionId);
        
        if (existingIdx !== -1) {
          localHistory[existingIdx] = historyItem;
        } else {
          localHistory.unshift(historyItem);
        }
        
        localStorage.setItem('hack2hire_history', JSON.stringify(localHistory));
      } catch (e) {
        console.error("Failed to save history", e);
      }
    }
  }, [report, sessionId]);

  const handleStartNew = () => {
    clearSession();
    navigate('/');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied! Share with recruiters 🎉");
  };

  const handleDownloadPDF = async () => {
    if (downloading) return;
    setDownloading(true);
    const toastId = toast.loading('Generating PDF report...');
    try {
      const element = document.getElementById('report-content');
      
      const canvas = await html2canvas(element, { scale: 1.5, useCORS: true, logging: false });
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      let heightLeft = pdfHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pdf.internal.pageSize.getHeight();
      
      while (heightLeft >= 0) {
        position = heightLeft - pdf.internal.pageSize.getHeight();
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();
      }
      
      const fileName = `Hack2Hire_Report_${(report?.extracted_profile?.name || 'Candidate').replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      toast.success('Report downloaded!', { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate PDF', { id: toastId });
    } finally {
      setDownloading(false);
    }
  };

  const handleSendEmail = async () => {
    if (!email) return toast.error("Please enter an email address");
    setSendingEmail(true);
    try {
      await sendEmail(sessionId, email, report);
      toast.success("Report emailed successfully!");
      setShowEmailModal(false);
      setEmail('');
    } catch(e) {
      toast.error("Failed to send email");
    } finally {
      setSendingEmail(false);
    }
  };

  // ── Guards ──────────────────────────────────────────────────────────────────
  if (loading) return <LoadingState />;
  if (error)
    return (
      <ErrorState
        message={error}
        onRetry={fetchReport}
        onHome={() => navigate('/')}
      />
    );
  if (!report) return null;

  // ── Destructure report ──────────────────────────────────────────────────────
  const {
    readiness_score,
    category,
    hiring_verdict,
    skill_breakdown,
    strengths,
    weaknesses,
    actionable_feedback,
    topic_scores,
    history,
    extracted_profile,
    status,
  } = report;

  const candidateName = extracted_profile?.name ?? 'Candidate';
  const role = extracted_profile?.target_role ?? extracted_profile?.role ?? '';
  const terminatedEarly = status === 'TERMINATED_EARLY';

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* ── Email Modal ── */}
      {showEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md relative"
          >
            <button onClick={() => setShowEmailModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X size={20} />
            </button>
            <h3 className="text-xl font-bold mb-2">Email Report</h3>
            <p className="text-sm text-gray-400 mb-4">Send a detailed summary of your results directly to your inbox or recruiter.</p>
            <input
              type="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black/50 border border-gray-700 rounded-xl px-4 py-3 mb-4 text-white focus:border-blue-500 focus:outline-none"
            />
            <button
              onClick={handleSendEmail}
              disabled={sendingEmail || !email}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {sendingEmail ? <span className="animate-spin border-2 border-white/20 border-t-white rounded-full w-4 h-4"></span> : <Mail size={16} />}
              {sendingEmail ? "Sending..." : "Send Report"}
            </button>
          </motion.div>
        </div>
      )}

      <div id="report-content" className="max-w-6xl mx-auto px-4 py-10 md:px-8 md:py-14 space-y-14 bg-[#0a0a0f]">

        {/* ── Early termination banner ── */}
        {terminatedEarly && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-amber-500/10 border border-amber-500/30 rounded-2xl px-5 py-4 flex items-start gap-3"
          >
            <span className="text-amber-400 text-lg mt-0.5">⚠</span>
            <div>
              <p className="text-amber-300 font-semibold text-sm">Interview ended early</p>
              <p className="text-amber-400/80 text-xs mt-0.5">
                The session was terminated due to consistently low scores. Results reflect
                answers given before termination.
              </p>
            </div>
          </motion.div>
        )}

        {/* ── PAGE TITLE ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="text-center"
        >
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
            Interview Results
          </h1>
          <p className="text-gray-400 mt-2 text-sm">
            AI-powered analysis of your mock interview performance
          </p>
        </motion.div>

        {/* ── SECTION 1: HERO — Gauge + Verdict ── */}
        <Section index={0}>
          <div className="flex flex-col md:flex-row gap-6 items-stretch">
            {/* Gauge card */}
            <div className="bg-gray-900 border border-gray-700 rounded-2xl p-8 flex flex-col items-center justify-center md:w-72 flex-shrink-0">
              <ReadinessGauge score={readiness_score} category={category} />
            </div>

            {/* Verdict card */}
            <div className="flex-1 min-h-[200px]">
              <VerdictCard
                verdict={hiring_verdict}
                candidateName={candidateName}
                role={role}
              />
            </div>
          </div>
        </Section>

        {/* ── SECTION 2: PERFORMANCE OVERVIEW ── */}
        <Section title="Performance Overview" index={1}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <PerformanceTrendChart history={history} topicScores={topic_scores} />
          </div>
        </Section>

        {/* ── SECTION 3: SKILL BREAKDOWN ── */}
        <Section title="Skill Breakdown" index={2}>
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6">
            <SkillBreakdownChart skillBreakdown={skill_breakdown} />
          </div>
        </Section>

        {/* ── SECTION 4: STRENGTHS & WEAKNESSES ── */}
        <Section title="Strengths & Areas to Improve" index={3}>
          <StrengthsWeaknesses strengths={strengths} weaknesses={weaknesses} />
        </Section>

        {/* ── SECTION 5: ACTIONABLE FEEDBACK ── */}
        <Section title="Actionable Feedback" index={4}>
          <FeedbackCards actionableFeedback={actionable_feedback} />
        </Section>

        {/* ── SECTION 6: QUESTION HISTORY ── */}
        <Section title="Question-by-Question Review" index={5}>
          <QuestionHistoryTable history={history} />
        </Section>

        {/* ── FOOTER ── */}
        <motion.div
          custom={6}
          variants={sectionVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4 pt-4 border-t border-gray-800"
        >
          <button
            onClick={handleStartNew}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600
              hover:bg-blue-500 active:scale-95 text-white font-semibold text-sm transition-all shadow-[0_0_15px_rgba(37,99,235,0.2)]"
          >
            <Plus size={16} />
            Start New Interview
          </button>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-800
              hover:bg-gray-700 active:scale-95 text-gray-300 font-semibold text-sm transition-all
              border border-gray-700"
          >
            <Share2 size={16} />
            Share Link
          </button>
          
          <button
            onClick={() => setShowEmailModal(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-800
              hover:bg-gray-700 active:scale-95 text-gray-300 font-semibold text-sm transition-all
              border border-gray-700"
          >
            <Mail size={16} />
            Email Report
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-800
              hover:bg-gray-700 active:scale-95 text-gray-300 font-semibold text-sm transition-all
              border border-gray-700 disabled:opacity-50"
          >
            {downloading ? <span className="animate-spin border-2 border-gray-400 border-t-transparent rounded-full w-4 h-4"></span> : <Download size={16} />}
            {downloading ? 'Generating PDF...' : 'Download PDF'}
          </button>
        </motion.div>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { ArrowLeft, ArrowRight, PlayCircle, Loader2 } from "lucide-react";

import ProfileCard from "../components/briefing/ProfileCard";
import SkillTags from "../components/briefing/SkillTags";
import InterviewRules from "../components/briefing/InterviewRules";
import { useSession } from "../context/SessionContext";
import { getSession, beginInterview } from "../api/interview";

// --- Circular Progress Component ---
const CircularProgress = ({ percentage }) => {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  const color = percentage >= 75 ? "text-emerald-500" : percentage >= 50 ? "text-amber-500" : "text-red-500";

  return (
    <div className="relative flex items-center justify-center w-20 h-20">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          cx="40"
          cy="40"
          r="30"
          stroke="currentColor"
          strokeWidth="6"
          fill="transparent"
          className="text-gray-700"
        />
        <motion.circle
          cx="40"
          cy="40"
          r="30"
          stroke="currentColor"
          strokeWidth="6"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={color}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute text-sm font-bold text-white">{percentage}%</div>
    </div>
  );
};

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.1,
    },
  },
};

const childVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Briefing() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { session, setSession, setInterviewState } = useSession();

  const [profile, setProfile] = useState(null);
  const [jdMatch, setJdMatch] = useState(null);
  const [fetching, setFetching] = useState(true);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    async function loadSession() {
      // Fast path: context already has this session
      if (session && session.session_id === sessionId) {
        const p = session.extracted_profile ?? session.profile ?? null;
        setProfile(p);
        setJdMatch(session.jd_match ?? null);
        setFetching(false);
        return;
      }

      try {
        const data = await getSession(sessionId);

        if (!data) {
          toast.error("Session not found.");
          navigate("/");
          return;
        }

        // Redirect if session is in an unexpected state
        if (data.status === "ACTIVE") {
          navigate(`/interview/${sessionId}`, { replace: true });
          return;
        }
        if (data.status === "COMPLETED" || data.status === "TERMINATED_EARLY") {
          navigate(`/results/${sessionId}`, { replace: true });
          return;
        }

        setSession(data); // full object — context normalises session_id + extracted_profile
        setProfile(data.extracted_profile ?? data.profile ?? null);
        setJdMatch(data.jd_match ?? null);
      } catch (err) {
        const message =
          err?.response?.status === 404
            ? "Session not found. Please start a new interview."
            : "Could not load session. Please try again.";
        toast.error(message);
        navigate("/");
      } finally {
        setFetching(false);
      }
    }

    loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  const handleBeginInterview = async () => {
    if (starting) return;
    setStarting(true);
    try {
      await beginInterview(sessionId);
      setInterviewState("in_progress");
      navigate(`/interview/${sessionId}`);
    } catch (err) {
      const message =
        err?.response?.data?.error ??
        err?.message ??
        "Failed to begin interview.";
      toast.error(message);
      setStarting(false);
    }
  };

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (fetching) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-9 h-9 text-blue-400 animate-spin" />
          <p className="text-sm text-gray-500">Loading your profile&hellip;</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#0a0a0f] overflow-x-hidden">
      {/* Background blobs */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-blue-700/8 blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full bg-purple-700/8 blur-[110px]" />
      </div>

      <motion.div
        variants={pageVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8"
      >
        {/* ── Back link ── */}
        <motion.div variants={childVariants}>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Back to upload
          </Link>
        </motion.div>

        {/* ── Page title ── */}
        <motion.div variants={childVariants}>
          <h1 className="text-3xl font-extrabold text-gray-100 leading-tight">
            Your Interview Briefing
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Review your profile and the interview format before you begin.
          </p>
        </motion.div>

        {/* ── Two-column layout ── */}
        <motion.div
          variants={childVariants}
          className="grid md:grid-cols-2 gap-6 items-start"
        >
          {/* Left: profile + skills */}
          <div className="flex flex-col gap-5">
            <ProfileCard profile={profile} />

            {profile?.skills?.length > 0 && !jdMatch && (
              <div className="bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-2xl p-6">
                <SkillTags skills={profile.skills} />
              </div>
            )}
            
            {jdMatch && (
              <div className="bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-2xl p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-100">Resume vs JD Match</h3>
                  <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    jdMatch.match_percentage >= 75 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    jdMatch.match_percentage >= 50 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}>
                    {jdMatch.recommendation || (jdMatch.match_percentage >= 75 ? 'Strong Match' : jdMatch.match_percentage >= 50 ? 'Moderate Match' : 'Weak Match')}
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <CircularProgress percentage={jdMatch.match_percentage || 0} />
                  <p className="text-sm text-gray-400 flex-1">
                    {jdMatch.experience_gap || "Analysis based on your provided resume and the target job description."}
                  </p>
                </div>
                
                {jdMatch.matched_skills && jdMatch.matched_skills.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">Matched Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {jdMatch.matched_skills.map((s, i) => (
                        <span key={i} className="px-2 py-1 rounded text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          ✓ {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {jdMatch.missing_skills && jdMatch.missing_skills.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-2">Missing Skills</h4>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {jdMatch.missing_skills.map((s, i) => (
                        <span key={i} className="px-2 py-1 rounded text-xs font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                          ✗ {s}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-amber-400 bg-amber-400/10 p-2 rounded border border-amber-400/20">
                      💡 Your interview will focus more heavily on: {jdMatch.missing_skills.slice(0, 3).join(", ")}.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: interview rules */}
          <div>
            <InterviewRules />
          </div>
        </motion.div>

        {/* ── Begin CTA ── */}
        <motion.div
          variants={childVariants}
          className="flex flex-col items-center gap-3 pt-2 pb-10"
        >
          <motion.button
            type="button"
            onClick={handleBeginInterview}
            disabled={starting}
            whileHover={!starting ? { scale: 1.04 } : undefined}
            whileTap={!starting ? { scale: 0.965 } : undefined}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
            className={[
              "flex items-center gap-3 px-12 py-4 rounded-xl text-lg font-bold",
              "transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
              starting
                ? "bg-gray-800 text-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-500 hover:to-emerald-400 text-white shadow-xl shadow-blue-700/25",
            ].join(" ")}
          >
            {starting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Starting&hellip;
              </>
            ) : (
              <>
                <PlayCircle className="w-5 h-5" />
                Begin Interview
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </motion.button>

          <p className="text-xs text-gray-600">
            Once you begin, the timer starts immediately on each question.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Loader2, Send, ChevronDown, ChevronUp, Clock, Search, SkipForward } from 'lucide-react';

import { useSession } from '../context/SessionContext';
import { getSession, beginInterview, submitAnswer } from '../api/session';
import ProgressBar from '../components/interview/ProgressBar';
import QuestionCard from '../components/interview/QuestionCard';
import AnswerEditor from '../components/interview/AnswerEditor';
import CountdownTimer from '../components/interview/CountdownTimer';
import LiveScoreSidebar from '../components/interview/LiveScoreSidebar';
import EarlyTerminationModal from '../components/interview/EarlyTerminationModal';
import DifficultyBadge from '../components/interview/DifficultyBadge';

// Recalculate consecutive weak answers from the tail of history
function calcConsecutiveWeak(history) {
  let count = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    if ((history[i].weighted_score ?? 0) < 3.5) count++;
    else break;
  }
  return count;
}

export default function Interview() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { session, updateSession } = useSession();

  // ─── Core state ─────────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [timerKey, setTimerKey] = useState(0);
  const [history, setHistory] = useState([]);
  const [consecutiveWeak, setConsecutiveWeak] = useState(0);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [showTerminationModal, setShowTerminationModal] = useState(false);
  const [terminationReason, setTerminationReason] = useState('');
  const [expandedIdx, setExpandedIdx] = useState(null);

  // --- New features state ---
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [violations, setViolations] = useState([]);
  const [skipsRemaining, setSkipsRemaining] = useState(2);
  const tabViolationsRef = useRef(0);
  const recognitionRef = useRef(null);

  // ─── Refs to avoid stale closures ───────────────────────────────────────────
  const timedOutRef = useRef(false);
  const isSubmittingRef = useRef(false);
  const questionStartRef = useRef(null);

  // Always-current pointer to the submit handler (avoids stale timer callback)
  const submitRef = useRef(null);

  // ─── Helpers ─────────────────────────────────────────────────────────────────
  const getTimeTaken = () => {
    if (!questionStartRef.current || !currentQuestion) return 0;
    const elapsed = Math.round((Date.now() - questionStartRef.current) / 1000);
    return Math.min(elapsed, currentQuestion.time_limit);
  };

  // --- Voice Input Setup ---
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        setVoiceSupported(true);
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        
        recognition.onresult = (event) => {
          let final = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              final += event.results[i][0].transcript + ' ';
            }
          }
          if (final) {
            setAnswer(prev => prev + (prev.endsWith(' ') || prev.length === 0 ? '' : ' ') + final);
          }
        };

        recognition.onerror = (event) => {
          console.error("Speech recognition error", event.error);
          setIsRecording(false);
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  const handleVoiceToggle = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (e) {
        console.error("Could not start recording", e);
      }
    }
  };

  // --- Anti-Cheat Tab Switch Detection ---
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmittingRef.current && !showTerminationModal && currentQuestion) {
        handleViolation('Tab Switch');
      }
    };
    const handleBlur = () => {
      if (!isSubmittingRef.current && !showTerminationModal && currentQuestion) {
        handleViolation('Window Blur');
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [currentQuestion, showTerminationModal]);

  const handleViolation = (type) => {
     tabViolationsRef.current += 1;
     const violation = { type, timestamp: Date.now(), question_index: questionNumber };
     setViolations(prev => [...prev, violation]);
     
     if (tabViolationsRef.current >= 3) {
        toast.error(`⚠️ ${type} detected! Interview integrity compromised.`);
     } else {
        toast.error(`⚠️ ${type} detected! (#${tabViolationsRef.current} of 3 allowed)`);
     }
  };

  const applyNextQuestion = (q) => {
    setCurrentQuestion(q);
    setAnswer('');
    setTimedOut(false);
    timedOutRef.current = false;
    setIsPlaying(true);
    setTimerKey((k) => k + 1);
  };

  // ─── Session initialisation ──────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      // Re-use in-memory context if available and correct session
      if (
        session?.sessionId === sessionId &&
        session?.status === 'IN_PROGRESS' &&
        session?.currentQuestion
      ) {
        setCurrentQuestion(session.currentQuestion);
        setHistory(session.history ?? []);
        setConsecutiveWeak(session.consecutiveWeak ?? 0);
        setQuestionNumber(session.questionNumber ?? 1);
        setTotalQuestions(session.totalQuestions ?? 10);
        setLoading(false);
        return;
      }

      try {
        const data = await getSession(sessionId);

        if (data.status === 'COMPLETED' || data.status === 'TERMINATED_EARLY') {
          navigate(`/results/${sessionId}`, { replace: true });
          return;
        }

        if (data.status === 'BRIEFING') {
          const bd = await beginInterview(sessionId);
          const q = {
            question: bd.question,
            question_id: bd.question_id,
            topic: bd.topic,
            type: bd.type,
            difficulty: bd.difficulty,
            time_limit: bd.time_limit,
          };
          setCurrentQuestion(q);
          setQuestionNumber(bd.question_number ?? 1);
          setTotalQuestions(bd.total ?? data.total_questions ?? 10);
          updateSession({
            sessionId,
            status: 'IN_PROGRESS',
            extractedProfile: data.extracted_profile ?? null,
            currentQuestion: q,
            history: [],
            consecutiveWeak: 0,
            questionNumber: bd.question_number ?? 1,
            totalQuestions: bd.total ?? data.total_questions ?? 10,
          });

        } else if (data.status === 'IN_PROGRESS') {
          const lastId = data.questions_asked?.[data.questions_asked.length - 1];
          const allQ = [
            ...(data.question_bank?.easy ?? []),
            ...(data.question_bank?.medium ?? []),
            ...(data.question_bank?.hard ?? []),
          ];
          const found = allQ.find((q) => q.id === lastId);
          if (!found) throw new Error('Current question not found in bank.');

          const q = {
            question: found.question,
            question_id: found.id,
            topic: found.topic,
            type: found.type,
            difficulty: data.current_difficulty,
            time_limit: found.time_limit,
            is_follow_up: found.is_follow_up
          };
          const hist = data.history ?? [];
          setCurrentQuestion(q);
          setHistory(hist);
          setConsecutiveWeak(calcConsecutiveWeak(hist));
          setQuestionNumber((data.current_index ?? 0) + 1);
          setTotalQuestions(data.total_questions ?? 10);

        } else {
          toast.error('Unexpected session state. Redirecting…');
          navigate('/', { replace: true });
          return;
        }

        setLoading(false);
      } catch (err) {
        const msg = err?.message ?? 'Failed to load session.';
        setLoadError(msg);
        setLoading(false);
        if ((err?.status ?? 0) === 404) {
          toast.error('Session not found.');
          navigate('/', { replace: true });
        }
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // Reset question start timestamp whenever a new question is loaded
  useEffect(() => {
    if (currentQuestion) {
      questionStartRef.current = Date.now();
    }
  }, [currentQuestion?.question_id]);

  // ─── Submit logic ────────────────────────────────────────────────────────────
  const handleSubmitAnswer = useCallback(
    async (autoSubmit = false, isSkipped = false) => {
      if (isSubmittingRef.current) return;

      const currentAnswer = autoSubmit ? '' : answer;

      if (!autoSubmit && !isSkipped && !currentAnswer.trim()) {
        const ok = window.confirm(
          'You are about to submit an empty answer. This will negatively affect your score. Continue?'
        );
        if (!ok) return;
      }

      isSubmittingRef.current = true;
      setIsSubmitting(true);
      setIsPlaying(false);
      
      // Stop recording if active
      if (isRecording) {
        recognitionRef.current?.stop();
        setIsRecording(false);
      }

      const timeTaken = autoSubmit
        ? (currentQuestion?.time_limit ?? 0)
        : getTimeTaken();

      try {
        const result = await submitAnswer(sessionId, {
          answer: isSkipped ? "SKIPPED" : currentAnswer,
          time_taken: timeTaken,
          timed_out: autoSubmit || timedOutRef.current,
          skipped: isSkipped,
          violations: violations
        });
        
        // Reset violations for next question
        setViolations([]);

        const newHistory = [...history, result.scored];
        const newWeak = calcConsecutiveWeak(newHistory);
        setHistory(newHistory);
        setConsecutiveWeak(newWeak);

        if (result.interview_ended) {
          updateSession({ sessionId, status: result.status, history: newHistory });

          if (result.status === 'TERMINATED_EARLY') {
            setTerminationReason(result.reason ?? '');
            setShowTerminationModal(true);
          } else {
            navigate(`/results/${sessionId}`);
          }
        } else {
          const nq = {
            question: result.next_question.question,
            question_id: result.next_question.question_id,
            topic: result.next_question.topic,
            type: result.next_question.type,
            difficulty: result.difficulty,
            time_limit: result.time_limit,
            is_follow_up: result.next_question.is_follow_up
          };
          const newQNum = result.question_number;
          const newTotal = result.total;

          applyNextQuestion(nq);
          setQuestionNumber(newQNum);
          setTotalQuestions(newTotal);
          updateSession({
            sessionId,
            status: 'IN_PROGRESS',
            currentQuestion: nq,
            history: newHistory,
            consecutiveWeak: newWeak,
            questionNumber: newQNum,
            totalQuestions: newTotal,
          });
        }
      } catch (err) {
        toast.error('Failed to submit answer. Please try again.');
        setIsPlaying(true);
      } finally {
        setIsSubmitting(false);
        isSubmittingRef.current = false;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [answer, currentQuestion, history, sessionId, violations, isRecording]
  );

  // Keep the ref always current so the stable timer callback can call it
  submitRef.current = handleSubmitAnswer;

  // Stable callback passed to CountdownTimer to avoid remounting on every render
  const handleTimerComplete = useCallback(() => {
    if (timedOutRef.current || isSubmittingRef.current) return;
    timedOutRef.current = true;
    setTimedOut(true);
    setIsPlaying(false);
    toast.error("Time's up! Moving to next question…");
    submitRef.current(true, false);
  }, []); // intentionally empty — uses refs only

  const handleSkip = () => {
    if (skipsRemaining <= 0 || isSubmittingRef.current) return;
    if (window.confirm("Skipping costs 3 penalty points. Confirm?")) {
      setSkipsRemaining(prev => prev - 1);
      submitRef.current(false, true); // autoSubmit=false, isSkipped=true
    }
  };

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  // ─── Render guards ───────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="text-blue-500 animate-spin" size={44} />
          <p className="text-gray-400 text-sm">Loading interview session…</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-sm">
          <p className="text-red-400 text-sm">{loadError}</p>
          <button
            onClick={() => navigate('/')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  // ─── Main layout ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <EarlyTerminationModal
        isOpen={showTerminationModal}
        reason={terminationReason}
        onViewResults={() => navigate(`/results/${sessionId}`)}
      />

      <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
        {/* Progress header */}
        <div className="mb-8">
          <ProgressBar current={questionNumber} total={totalQuestions} />
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* ── LEFT: main content ── */}
          <div className="flex-1 lg:w-0 space-y-5">
            {currentQuestion && (
              <>
                {currentQuestion.is_follow_up && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-sm font-bold shadow-[0_0_15px_rgba(249,115,22,0.15)]"
                  >
                    <Search size={14} /> Follow-up Question: The interviewer wants to dig deeper...
                  </motion.div>
                )}

                <QuestionCard
                  key={currentQuestion.question_id}
                  question={currentQuestion.question}
                  topic={currentQuestion.topic}
                  type={currentQuestion.type}
                  difficulty={currentQuestion.difficulty}
                  questionNumber={questionNumber}
                  total={totalQuestions}
                />

                <AnswerEditor
                  value={answer}
                  onChange={setAnswer}
                  disabled={timedOut || isSubmitting}
                  wordCount={wordCount}
                  onVoiceToggle={handleVoiceToggle}
                  isRecording={isRecording}
                  voiceSupported={voiceSupported}
                />

                <div className="flex items-center justify-between mt-4">
                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={skipsRemaining <= 0 || isSubmitting || timedOut}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium
                      text-gray-400 hover:text-gray-200 hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  >
                    <SkipForward size={14} />
                    Skip Question (-3 pts)
                    <span className="bg-gray-800 px-2 py-0.5 rounded text-xs ml-1">{skipsRemaining} left</span>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => handleSubmitAnswer(false, false)}
                    disabled={isSubmitting || timedOut}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600
                      hover:bg-blue-500 disabled:bg-blue-900 disabled:opacity-50
                      text-white font-semibold text-sm transition-all active:scale-95 shadow-[0_0_20px_rgba(37,99,235,0.2)]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Submitting…
                      </>
                    ) : (
                      <>
                        <Send size={15} />
                        Submit Answer
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* ── Previous answers accordion ── */}
            {history.length > 0 && (
              <div className="bg-gray-900 border border-gray-700 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-800">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    Previous Answers ({history.length})
                  </h3>
                </div>

                <div className="divide-y divide-gray-800">
                  {history.map((item, idx) => (
                    <div key={idx}>
                      <button
                        type="button"
                        onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                        className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left
                          hover:bg-gray-800/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-xs text-gray-500 flex-shrink-0">Q{idx + 1}</span>
                          <DifficultyBadge difficulty={item.difficulty} />
                          <span className="text-sm text-gray-300 truncate">{item.question}</span>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          {item.timed_out && (
                            <span className="inline-flex items-center gap-1 text-xs text-orange-400">
                              <Clock size={11} />
                              Timed Out
                            </span>
                          )}
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              item.weighted_score >= 7
                                ? 'text-green-400'
                                : item.weighted_score >= 5
                                ? 'text-yellow-400'
                                : 'text-red-400'
                            }`}
                          >
                            {item.weighted_score.toFixed(1)}/10
                          </span>
                          {expandedIdx === idx ? (
                            <ChevronUp size={15} className="text-gray-500" />
                          ) : (
                            <ChevronDown size={15} className="text-gray-500" />
                          )}
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {expandedIdx === idx && (
                          <motion.div
                            key="content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22, ease: 'easeInOut' }}
                            style={{ overflow: 'hidden' }}
                          >
                            <div className="px-6 py-5 bg-gray-800/30 space-y-4 border-t border-gray-800">
                              <div>
                                <p className="text-xs font-medium text-gray-500 mb-1">Your answer</p>
                                <p className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap">
                                  {item.answer || (
                                    <span className="italic text-gray-500">No answer provided</span>
                                  )}
                                </p>
                              </div>
                              {item.brief_feedback && (
                                <div>
                                  <p className="text-xs font-medium text-gray-500 mb-1">AI Feedback</p>
                                  <p className="text-sm text-gray-300 leading-relaxed">
                                    {item.brief_feedback}
                                  </p>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ── RIGHT: sidebar ── */}
          <div className="lg:w-72 xl:w-80 flex-shrink-0 space-y-5">
            {currentQuestion && (
              <CountdownTimer
                key={timerKey}
                timeLimit={currentQuestion.time_limit}
                onComplete={handleTimerComplete}
                isPlaying={isPlaying}
              />
            )}

            <LiveScoreSidebar
              history={history}
              consecutiveWeak={consecutiveWeak}
              currentDifficulty={currentQuestion?.difficulty}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

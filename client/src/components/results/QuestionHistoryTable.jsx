import { Fragment, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Clock } from "lucide-react";
import DifficultyBadge from "../interview/DifficultyBadge";

function formatTime(seconds) {
  const s = Math.round(seconds ?? 0);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (m === 0) return `${rem}s`;
  return `${m}m ${rem}s`;
}

function scoreClass(score) {
  if (score >= 7) return "text-green-400";
  if (score >= 5) return "text-yellow-400";
  return "text-red-400";
}

function scoreBg(score) {
  if (score >= 7) return "bg-green-500";
  if (score >= 5) return "bg-yellow-500";
  return "bg-red-500";
}

const DIMENSIONS = [
  { key: "accuracy", label: "Accuracy" },
  { key: "clarity", label: "Clarity" },
  { key: "depth", label: "Depth" },
  { key: "relevance", label: "Relevance" },
  { key: "time_efficiency", label: "Time Efficiency" },
];

function DimensionBar({ label, value }) {
  const pct = Math.min(Math.max((value / 10) * 100, 0), 100);
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-400">{label}</span>
        <span className={`font-medium ${scoreClass(value)}`}>
          {value?.toFixed(1) ?? "—"}
        </span>
      </div>
      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${scoreBg(value)}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function ExpandedRow({ item }) {
  return (
    <div className="px-4 py-5 bg-gray-800/30 border-t border-gray-800 space-y-5">
      {/* Answer */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Answer
        </p>
        <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
          {item.answer || (
            <span className="italic text-gray-500">No answer provided</span>
          )}
        </p>
      </div>

      {/* Score breakdown */}
      {item.scores && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Score Breakdown
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DIMENSIONS.map(({ key, label }) => (
              <DimensionBar key={key} label={label} value={item.scores[key]} />
            ))}
          </div>
        </div>
      )}

      {/* Feedback */}
      {item.brief_feedback && (
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            AI Feedback
          </p>
          <p className="text-sm text-gray-300 leading-relaxed">
            {item.brief_feedback}
          </p>
        </div>
      )}
    </div>
  );
}

export default function QuestionHistoryTable({ history }) {
  const [expandedIdx, setExpandedIdx] = useState(null);

  if (!history?.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">
        No question history available.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-700">
      <table className="w-full text-sm min-w-[600px]">
        <thead>
          <tr className="bg-gray-800/60 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <th className="px-4 py-3 text-left w-8">#</th>
            <th className="px-4 py-3 text-left">Question</th>
            <th className="px-4 py-3 text-left w-24">Difficulty</th>
            <th className="px-4 py-3 text-left w-20">Score</th>
            <th className="px-4 py-3 text-left w-20">Time</th>
            <th className="px-4 py-3 text-left">Feedback</th>
            <th className="px-2 py-3 w-8" />
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800">
          {history.map((item, idx) => (
            <Fragment key={idx}>
              <tr
                onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                className="cursor-pointer hover:bg-gray-800/40 transition-colors group"
              >
                {/* # */}
                <td className="px-4 py-3.5 text-gray-500 font-medium">
                  {idx + 1}
                </td>

                {/* Question */}
                <td className="px-4 py-3.5 max-w-[260px]">
                  <div className="flex items-center gap-2">
                    {item.timed_out && (
                      <span className="inline-flex items-center gap-0.5 text-xs text-orange-400 flex-shrink-0">
                        <Clock size={10} />
                        Out
                      </span>
                    )}
                    <span
                      className="text-gray-200 truncate"
                      title={item.question}
                    >
                      {item.question}
                    </span>
                  </div>
                </td>

                {/* Difficulty */}
                <td className="px-4 py-3.5">
                  <DifficultyBadge difficulty={item.difficulty} />
                </td>

                {/* Score */}
                <td className="px-4 py-3.5">
                  <span
                    className={`font-bold tabular-nums ${scoreClass(item.weighted_score)}`}
                  >
                    {item.weighted_score?.toFixed(1) ?? "—"}
                    <span className="text-gray-600 font-normal">/10</span>
                  </span>
                </td>

                {/* Time */}
                <td className="px-4 py-3.5 text-gray-400 tabular-nums">
                  {item.timed_out ? (
                    <span className="text-orange-400">Timed Out</span>
                  ) : (
                    formatTime(item.time_taken)
                  )}
                </td>

                {/* Feedback preview */}
                <td className="px-4 py-3.5 text-gray-500 max-w-[200px]">
                  <span className="truncate block">
                    {item.brief_feedback || "—"}
                  </span>
                </td>

                {/* Expand icon */}
                <td className="px-2 py-3.5 text-gray-600 group-hover:text-gray-400 transition-colors">
                  {expandedIdx === idx ? (
                    <ChevronUp size={14} />
                  ) : (
                    <ChevronDown size={14} />
                  )}
                </td>
              </tr>

              {/* Expanded details */}
              <AnimatePresence initial={false}>
                {expandedIdx === idx && (
                  <motion.tr
                    key={`expanded-${idx}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <td colSpan={7} className="p-0">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                        style={{ overflow: "hidden" }}
                      >
                        <ExpandedRow item={item} />
                      </motion.div>
                    </td>
                  </motion.tr>
                )}
              </AnimatePresence>
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

import { useState } from "react";
import { Type, X } from "lucide-react";

export default function AnswerEditor({
  value,
  onChange,
  disabled,
  wordCount,
  onVoiceToggle,
  isRecording,
  voiceSupported,
}) {
  const [isMonospace, setIsMonospace] = useState(false);

  const computedWordCount =
    wordCount !== undefined
      ? wordCount
      : value.trim()
        ? value.trim().split(/\s+/).length
        : 0;

  return (
    <div className="space-y-2">
      {/* ── Toolbar ── */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Monospace toggle */}
          <button
            type="button"
            onClick={() => setIsMonospace((v) => !v)}
            disabled={disabled}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
              ${
                isMonospace
                  ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                  : "bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700"
              }
              ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
          >
            <Type size={11} />
            Monospace
          </button>

          {/* Clear button */}
          {!disabled && value.length > 0 && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700 transition-colors"
            >
              <X size={11} />
              Clear
            </button>
          )}

          {/* Voice input button */}
          {voiceSupported === false ? (
            <button
              type="button"
              disabled
              title="Voice input is not supported in this browser"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                bg-gray-800 text-gray-600 border border-gray-700 opacity-50 cursor-not-allowed"
            >
              🎤 Voice N/A
            </button>
          ) : (
            <button
              type="button"
              onClick={onVoiceToggle}
              disabled={disabled}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
                ${
                  isRecording
                    ? "bg-red-500/20 text-red-400 border border-red-500 shadow-[0_0_0_3px_rgba(239,68,68,0.25)] animate-pulse"
                    : "bg-gray-800 text-gray-400 border border-gray-700 hover:bg-gray-700"
                }
                ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            >
              {isRecording ? "⏹ Stop" : "🎤 Speak Answer"}
            </button>
          )}
        </div>

        {/* Word count + recording indicator */}
        <div className="flex items-center gap-2">
          {isRecording && (
            <span
              className="w-2 h-2 rounded-full bg-red-500 animate-pulse flex-shrink-0"
              title="Recording…"
            />
          )}
          <span className="text-xs text-gray-500 tabular-nums">
            {computedWordCount} {computedWordCount === 1 ? "word" : "words"}
          </span>
        </div>
      </div>

      {/* ── Textarea ── */}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="Type your answer here…"
          className={`w-full min-h-[200px] resize-y bg-gray-900 border rounded-xl p-4 text-sm text-white
            placeholder-gray-600 leading-relaxed outline-none transition-colors
            ${isMonospace ? "font-mono" : "font-sans"}
            ${
              isRecording
                ? "border-red-500"
                : disabled
                  ? "border-gray-800 opacity-60 cursor-not-allowed"
                  : "border-gray-700 focus:border-blue-500"
            }`}
        />

        {disabled && (
          <div className="absolute bottom-3 left-4 flex items-center gap-2 pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse flex-shrink-0" />
            <span className="text-xs text-red-400">
              Time's up — answer locked
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

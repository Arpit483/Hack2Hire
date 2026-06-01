import { Sparkles } from 'lucide-react';

export default function VerdictCard({ verdict, candidateName, role }) {
  return (
    /* Gradient border via 1px-padding trick */
    <div className="relative rounded-2xl p-px bg-gradient-to-br from-blue-500/40 via-purple-500/20 to-transparent h-full">
      <div className="h-full bg-gray-900/90 backdrop-blur-sm rounded-2xl p-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
            <Sparkles size={15} className="text-blue-400" />
          </div>
          <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest">
            AI Hiring Verdict
          </span>
        </div>

        {/* Candidate info */}
        <div>
          <h2 className="text-xl font-bold text-white leading-tight">
            {candidateName || 'Candidate'}
          </h2>
          {role && (
            <p className="text-sm text-gray-400 mt-0.5">Applying for: {role}</p>
          )}
        </div>

        {/* Verdict text */}
        <div className="flex-1">
          <p className="text-sm text-gray-300 leading-relaxed">
            {verdict || 'Verdict is being generated…'}
          </p>
        </div>

        {/* Decorative subtle gradient overlay */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-blue-500/5 to-transparent pointer-events-none" />
      </div>
    </div>
  );
}

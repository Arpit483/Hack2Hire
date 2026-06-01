import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, GraduationCap, Star } from 'lucide-react';

function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

function scoreColorBar(score) {
  if (score >= 7) return 'bg-green-500';
  if (score >= 4) return 'bg-yellow-500';
  return 'bg-red-500';
}

function scoreColorText(score) {
  if (score >= 7) return 'text-green-400';
  if (score >= 4) return 'text-yellow-400';
  return 'text-red-400';
}

export default function ProfileCard({ profile }) {
  if (!profile) return null;

  const {
    name = 'Candidate',
    education = '',
    experience_years = 0,
    summary = '',
    role_relevance_score = 0,
    key_projects = [],
  } = profile;

  const clampedScore = Math.min(Math.max(Number(role_relevance_score) || 0, 0), 10);
  const barWidth = `${clampedScore * 10}%`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="bg-gray-900/80 backdrop-blur-md border border-gray-700 rounded-2xl p-6 flex flex-col gap-5"
    >
      {/* Avatar + identity */}
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0 shadow-lg">
          <span className="text-lg font-bold text-white leading-none">{getInitials(name)}</span>
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-gray-100 leading-tight truncate">{name}</h2>
          {education && (
            <div className="flex items-center gap-1.5 mt-1">
              <GraduationCap className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <span className="text-xs text-gray-400 truncate">{education}</span>
            </div>
          )}
          {experience_years > 0 && (
            <div className="flex items-center gap-1.5 mt-0.5">
              <Briefcase className="w-3.5 h-3.5 text-gray-500 shrink-0" />
              <span className="text-xs text-gray-400">
                {experience_years} year{experience_years !== 1 ? 's' : ''} of experience
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <p className="text-sm text-gray-400 leading-relaxed border-l-2 border-blue-500/40 pl-3 italic">
          {summary}
        </p>
      )}

      {/* Role relevance gauge */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-medium text-gray-400">Role Relevance</span>
          </div>
          <span className={`text-sm font-bold tabular-nums ${scoreColorText(clampedScore)}`}>
            {clampedScore} / 10
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-gray-800 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: barWidth }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
            className={`h-full rounded-full ${scoreColorBar(clampedScore)}`}
          />
        </div>
      </div>

      {/* Key projects */}
      {key_projects.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Key Projects
          </h4>
          <ul className="flex flex-col gap-1.5">
            {key_projects.map((project, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-[7px] shrink-0" />
                <span className="text-sm text-gray-300 leading-snug">{project}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}

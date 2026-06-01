import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Brain, Zap } from 'lucide-react'

export default function Navbar() {
  const { pathname } = useLocation()

  // Hide navbar entirely on the live interview page — no distractions
  const isInterviewPage = pathname.startsWith('/interview/')

  if (isInterviewPage) return null

  const isResultsPage  = pathname.startsWith('/results/')
  const isBriefingPage = pathname.startsWith('/briefing/')

  return (
    <motion.nav
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y:   0  }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="sticky top-0 z-50 w-full border-b border-blue-500/10 bg-[#0a0a0f]/85 backdrop-blur-md"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">

          {/* ── Brand ── */}
          <Link
            to="/"
            className="group flex items-center gap-3 select-none"
            aria-label="Hack2Hire – go to home"
          >
            <div className="relative flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 transition-all duration-200 group-hover:border-blue-400/40 group-hover:bg-blue-500/20 group-hover:shadow-electric-sm">
              <Brain className="h-[18px] w-[18px] text-blue-400" strokeWidth={2} />
              {/* Live indicator dot */}
              <span className="absolute -right-[3px] -top-[3px] flex h-2.5 w-2.5 items-center justify-center">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
            </div>

            <div className="flex flex-col leading-none">
              <span className="text-[17px] font-extrabold tracking-tight text-white transition-colors duration-200 group-hover:text-blue-300">
                Hack2Hire
              </span>
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-emerald-400/70">
                AI Mock Interview
              </span>
            </div>
          </Link>

          {/* ── Right-side badges ── */}
          <div className="flex items-center gap-3">
            {(isResultsPage || isBriefingPage) && (
              <motion.span
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x:  0 }}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 px-3 py-1 text-xs font-medium text-blue-300"
              >
                {isResultsPage  ? '📊 Results'  : '📋 Briefing'}
              </motion.span>
            )}

            <Link
              to="/history"
              className="text-[12px] font-semibold text-gray-400 hover:text-white transition-colors"
            >
              History
            </Link>

            <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5">
              <Zap className="h-3 w-3 text-emerald-400" strokeWidth={2.5} />
              <span className="text-[11px] font-semibold text-emerald-400">
                AI Powered
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}

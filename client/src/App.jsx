import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AnimatePresence } from 'framer-motion'

import { SessionProvider } from './context/SessionContext'
import Navbar from './components/layout/Navbar'
import PageTransition from './components/layout/PageTransition'

// ─── Lazy Page Imports ────────────────────────────────────────────────────────
const Landing   = lazy(() => import('./pages/Landing'))
const Briefing  = lazy(() => import('./pages/Briefing'))
const Interview = lazy(() => import('./pages/Interview'))
const Results   = lazy(() => import('./pages/Results'))
const History   = lazy(() => import('./pages/History'))

// ─── Loading Fallback ─────────────────────────────────────────────────────────
function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0a0f]">
      <div className="flex flex-col items-center gap-5">
        <div className="relative">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-blue-500/20 border-t-blue-500" />
          <div className="absolute inset-0 rounded-full blur-sm" />
        </div>
        <p className="text-sm font-medium text-gray-400">Loading…</p>
      </div>
    </div>
  )
}

// ─── Error Boundary ───────────────────────────────────────────────────────────
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0a0a0f] px-4">
          <div className="text-center">
            <p className="mb-2 text-4xl">⚠️</p>
            <h2 className="mb-1 text-xl font-semibold text-white">
              Failed to load page
            </h2>
            <p className="max-w-md text-sm text-gray-400">
              {this.state.error?.message ?? 'An unexpected error occurred.'}
            </p>
          </div>
          <button
            onClick={() => window.location.replace('/')}
            className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-medium text-blue-400 transition-colors hover:bg-blue-500/20"
          >
            Back to Home
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Wrapped Page Helper ──────────────────────────────────────────────────────
function Page({ Component }) {
  return (
    <PageTransition>
      <ErrorBoundary>
        <Suspense fallback={<LoadingFallback />}>
          <Component />
        </Suspense>
      </ErrorBoundary>
    </PageTransition>
  )
}

// ─── Animated Route Tree ──────────────────────────────────────────────────────
function AnimatedRoutes() {
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/"                    element={<Page Component={Landing}   />} />
        <Route path="/briefing/:sessionId" element={<Page Component={Briefing}  />} />
        <Route path="/interview/:sessionId"element={<Page Component={Interview} />} />
        <Route path="/results/:sessionId"  element={<Page Component={Results}   />} />
        <Route path="/history"             element={<Page Component={History}   />} />
        <Route path="*"                    element={<Navigate to="/" replace    />} />
      </Routes>
    </AnimatePresence>
  )
}

// ─── Root App Component ───────────────────────────────────────────────────────
export default function App() {
  return (
    <SessionProvider>
      <Toaster
        position="top-right"
        gutter={10}
        toastOptions={{
          style: {
            background:   '#1a1a2e',
            color:        '#ffffff',
            border:       '1px solid rgba(59, 130, 246, 0.2)',
            borderRadius: '10px',
            fontSize:     '14px',
            fontFamily:   'Inter, sans-serif',
            boxShadow:    '0 4px 24px rgba(0, 0, 0, 0.5)',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary:   '#10B981',
              secondary: '#1a1a2e',
            },
          },
          error: {
            duration: 4500,
            iconTheme: {
              primary:   '#EF4444',
              secondary: '#1a1a2e',
            },
          },
          loading: {
            iconTheme: {
              primary:   '#3B82F6',
              secondary: '#1a1a2e',
            },
          },
        }}
      />
      <Navbar />
      <AnimatedRoutes />
    </SessionProvider>
  )
}

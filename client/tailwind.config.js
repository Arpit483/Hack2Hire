/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        electric: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3B82F6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        neon: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10B981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        surface: {
          50:  '#f8fafc',
          100: '#1a1a2e',
          200: '#16213e',
          300: '#0f1f3d',
          400: '#111827',
          500: '#0a0a0f',
          600: '#050508',
        },
      },
      animation: {
        'pulse-ring':      'pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        'fade-in':         'fade-in 0.5s ease-out forwards',
        'slide-in-right':  'slide-in-right 0.4s ease-out forwards',
        'gradient-shift':  'gradient-shift 10s ease infinite',
        'spin-slow':       'spin 3s linear infinite',
        'bounce-slow':     'bounce 2s ease-in-out infinite',
        'shimmer':         'shimmer 2s infinite linear',
      },
      keyframes: {
        'pulse-ring': {
          '0%':       { transform: 'scale(1)',    opacity: '1' },
          '50%':      { transform: 'scale(1.06)', opacity: '0.8' },
          '100%':     { transform: 'scale(1)',    opacity: '1' },
        },
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          '0%':   { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'gradient-shift': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%':      { backgroundPosition: '100% 50%' },
        },
        'shimmer': {
          '0%':   { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition:  '1000px 0' },
        },
      },
      backgroundImage: {
        'hero-gradient':
          'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0a0a0f 100%)',
        'card-gradient':
          'linear-gradient(145deg, rgba(59,130,246,0.08), rgba(16,185,129,0.04))',
        'border-gradient':
          'linear-gradient(135deg, rgba(59,130,246,0.4), rgba(16,185,129,0.4))',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Menlo', 'monospace'],
      },
      boxShadow: {
        electric:  '0 0 24px rgba(59,130,246,0.3)',
        'electric-sm': '0 0 12px rgba(59,130,246,0.2)',
        neon:      '0 0 24px rgba(16,185,129,0.3)',
        'neon-sm': '0 0 12px rgba(16,185,129,0.2)',
        card:      '0 4px 24px rgba(0,0,0,0.5)',
        'card-lg': '0 8px 40px rgba(0,0,0,0.6)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
    },
  },
  plugins: [],
}

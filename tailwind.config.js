/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          900: '#1e1b4b',
        },
        // Dark surface palette — deep navy/charcoal
        navy: {
          50:  '#f0f4ff',
          100: '#e0e8ff',
          800: '#0d1424',
          850: '#0a1020',
          900: '#07090f',
          950: '#040608',
        },
        surface: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          700: '#1e2a3a',
          800: '#131c2e',
          850: '#0e1628',
          900: '#090e1a',
          950: '#060b14',
        },
        glass: {
          border: 'rgba(255,255,255,0.08)',
          bg:     'rgba(255,255,255,0.04)',
          hover:  'rgba(255,255,255,0.07)',
        },
      },
      backgroundImage: {
        'gradient-radial':   'radial-gradient(var(--tw-gradient-stops))',
        'gradient-sidebar':  'linear-gradient(180deg, #0a1020 0%, #0d1830 50%, #0a1020 100%)',
        'gradient-card':     'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
        'shimmer':           'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)',
      },
      boxShadow: {
        'glow':         '0 0 24px rgba(99,102,241,0.35)',
        'glow-sm':      '0 0 12px rgba(99,102,241,0.25)',
        'glow-emerald': '0 0 12px rgba(52,211,153,0.4)',
        'card-dark':    '0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
        'card-hover':   '0 8px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)',
        'sidebar':      '4px 0 32px rgba(0,0,0,0.5)',
        'inset-top':    'inset 0 1px 0 rgba(255,255,255,0.06)',
      },
      animation: {
        'shimmer':      'shimmer 2s linear infinite',
        'fade-in':      'fadeIn 0.4s ease forwards',
        'slide-up':     'slideUp 0.35s cubic-bezier(0.34,1.56,0.64,1) forwards',
        'slide-in':     'slideIn 0.3s cubic-bezier(0.34,1.56,0.64,1) forwards',
        'pulse-slow':   'pulse 3s ease-in-out infinite',
        'spin-slow':    'spin 3s linear infinite',
        'stream':       'stream 0.05s steps(1) infinite',
        'blink':        'blink 1s step-end infinite',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-8px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
}

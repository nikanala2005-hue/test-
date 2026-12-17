/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#111416',
        ink2: '#1A1D1F',
        night: '#0B0D0E',
        ivory: '#F4F0E9',
        beige: '#E7DFD3',
        gold: '#B99A68',
        'gold-muted': '#92764F',
        muted: '#A7A7A2',
      },
      fontFamily: {
        display: ['Peyda', 'Vazirmatn', 'system-ui', 'sans-serif'],
        sans: ['Vazirmatn', 'Peyda', 'system-ui', 'sans-serif'],
      },
      /* Persian script must never be tracked tightly — it breaks the joins. */
      letterSpacing: {
        label: '0.02em',
        wide2: '0.08em',
      },
      maxWidth: {
        shell: '1400px',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'line-draw': {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
        'hero-in': {
          from: { opacity: '0', transform: 'translateY(34px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 1s cubic-bezier(0.22,1,0.36,1) both',
        'hero-in': 'hero-in 1.1s cubic-bezier(0.22,1,0.36,1) both',
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#e63946',
          dark: '#c1121f',
          soft: '#fdecee',
        },
        navy: {
          DEFAULT: '#1d3557',
          light: '#2b4a75',
        },
        ink: '#1f2937',
        muted: '#6c757d',
        soft: '#f8f9fa',
      },
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04)',
        lift: '0 18px 40px -24px rgba(15, 23, 42, 0.35)',
      },
      maxWidth: {
        shell: '1280px',
      },
    },
  },
  plugins: [],
};

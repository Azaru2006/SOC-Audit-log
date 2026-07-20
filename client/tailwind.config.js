/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        base: {
          950: '#05070d',
          900: '#0a0e17',
          800: '#0f1420',
          700: '#161c2c',
          600: '#212a3e',
        },
        accent: {
          400: '#4f8cff',
          500: '#3b76f6',
          600: '#2c5fd6',
          glow: '#5ea1ff',
        },
        severity: {
          low: '#3ba9563d',
          medium: '#e0a5273d',
          high: '#e0682e3d',
          critical: '#e0323d3d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        glow: '0 0 20px rgba(79, 140, 255, 0.35)',
      },
      backdropBlur: {
        xs: '2px',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
      animation: {
        fadeIn: 'fadeIn 0.3s ease-out',
        slideUp: 'slideUp 0.35s ease-out',
      },
    },
  },
  plugins: [],
};

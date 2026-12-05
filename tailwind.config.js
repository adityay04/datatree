export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        google: '#4285F4',
        amazon: '#F59E0B',
        meta: '#7C3AED',
        graphite: {
          800: '#1e2026',
          900: '#141519',
          950: '#0b0c10',
        }
      },
      boxShadow: {
        'glass-highlight': 'inset 0 1px 0 0 rgba(255,255,255,0.1)',
        'glow-google': '0 0 20px -5px rgba(66,133,244,0.4)',
        'glow-amazon': '0 0 20px -5px rgba(245,158,11,0.4)',
        'glow-meta': '0 0 20px -5px rgba(124,58,237,0.4)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: 0, transform: 'translateY(10px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .4s cubic-bezier(.16,1,.3,1) both',
      },
    },
  },
  plugins: [],
};
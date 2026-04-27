/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Night-sky palette
        sky: {
          950: '#03051a',
          900: '#070a26',
          800: '#0c1238',
          700: '#141a4d',
          600: '#1d2566',
          500: '#2c3585',
        },
        nebula: {
          purple: '#5b3b8c',
          pink: '#b14ea8',
          cyan: '#3fc1c9',
        },
        star: '#f6f4d2',
        // Trading semantics
        bull: '#22c55e',
        bear: '#ef4444',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      animation: {
        twinkle: 'twinkle 4s ease-in-out infinite',
        'twinkle-slow': 'twinkle 8s ease-in-out infinite',
        drift: 'drift 60s linear infinite',
        'fade-up': 'fade-up 0.8s ease-out both',
        glow: 'glow 3s ease-in-out infinite',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        },
        drift: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-2000px)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(63, 193, 201, 0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(63, 193, 201, 0.8)' },
        },
      },
    },
  },
  plugins: [],
};

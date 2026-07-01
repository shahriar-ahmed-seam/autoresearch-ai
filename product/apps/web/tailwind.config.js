/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
        serif: ['Newsreader', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          200: '#c4d3ff',
          300: '#9db4ff',
          400: '#6b8eff',
          500: '#4d6ef5',
          600: '#3b56e8',
          700: '#2c41d4',
          800: '#2434a8',
          900: '#1a2580',
        },
        surface: {
          950: '#070b15',
          900: '#0a0e1a',
          800: '#0c1322',
          700: '#111a2e',
          600: '#16203a',
          500: '#1f2c4d',
        },
      },
      keyframes: {
        'fade-in': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'pulse-glow': { '0%,100%': { boxShadow: '0 0 20px rgba(107,142,255,0.15)' }, '50%': { boxShadow: '0 0 36px rgba(107,142,255,0.45)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out both',
        'pulse-glow': 'pulse-glow 1.6s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};

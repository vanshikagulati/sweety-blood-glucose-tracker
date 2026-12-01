/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        sweety: {
          bg: '#FFF8FA',
          blush: '#FDF2F6',
          pink: '#FCE7F3',
          rose: '#F472B6',
          navy: '#0F172A',
          slate: '#334155',
          muted: '#64748B',
        },
        lavender: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
        },
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(139, 92, 246, 0.12), 0 4px 12px -4px rgba(244, 114, 182, 0.08)',
        card: '0 4px 20px -2px rgba(15, 23, 42, 0.04), 0 2px 8px -2px rgba(244, 114, 182, 0.06)',
      },
    },
  },
  plugins: [],
};

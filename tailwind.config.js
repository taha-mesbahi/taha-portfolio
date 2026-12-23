/** @type {import('tailwindcss').Config} */
const color = (name) => `rgb(var(--${name}) / <alpha-value>)`;
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      // SF Pro sur les appareils Apple, Inter ailleurs
      fontFamily: { sans: ['-apple-system', 'BlinkMacSystemFont', '"Inter Variable"', 'system-ui', 'sans-serif'] },
      colors: Object.fromEntries(['ink', 'panel', 'card', 'line', 'text', 'muted', 'signal'].map((n) => [n, color(n)])),
      boxShadow: { card: 'var(--shadow-card)', phone: 'var(--shadow-phone)', float: 'var(--shadow-float)' },
      letterSpacing: { display: '-0.028em' },
    },
  },
  plugins: [],
};

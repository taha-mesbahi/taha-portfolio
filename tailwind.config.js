/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ['"Bricolage Grotesque Variable"', 'system-ui', 'sans-serif'] },
      colors: { ink: '#050505', panel: '#0d1112', line: '#242b2d', text: '#e9efee', muted: '#9ba7a8', signal: '#81D8D0', alert: '#ff8f5a' },
    },
  },
  plugins: [],
};

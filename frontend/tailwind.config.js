/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        evoyage: {
          dark: '#0B111E',
          surface: '#121A2A',
          card: '#182236',
          border: '#24324D',
          accent: '#00F0FF',
          green: '#10B981',
          amber: '#F59E0B',
          rose: '#F43F5E',
          purple: '#8B5CF6'
        }
      }
    },
  },
  plugins: [],
}

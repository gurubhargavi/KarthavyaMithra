/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#F8FAFC',
          primary: '#6D5DFC',
          secondary: '#8B5CF6',
          accent: '#14B8A6',
          dark: '#0F172A',
          white: '#FFFFFF',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 4px 20px -2px rgba(109, 93, 252, 0.08), 0 2px 8px -1px rgba(109, 93, 252, 0.04)',
        glow: '0 0 15px rgba(109, 93, 252, 0.15)',
      }
    },
  },
  plugins: [],
}
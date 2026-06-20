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
          bg: '#FAF7F2',
          primary: '#C96A28',
          secondary: '#8B5E3C',
          dark: '#2D2A26',
          accent: '#E8DCCF',
          white: '#FFFFFF',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 4px 20px -2px rgba(139, 94, 60, 0.08), 0 2px 8px -1px rgba(139, 94, 60, 0.04)',
        glow: '0 0 15px rgba(201, 106, 40, 0.15)',
      }
    },
  },
  plugins: [],
}

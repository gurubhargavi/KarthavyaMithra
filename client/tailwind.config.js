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
          secondaryText: '#6B5B4A',
          accentCream: '#E8DCCF',
          accentGreen: '#6BA368',
          white: '#FFFFFF',
        },
        // Semantic aliases for backwards compatibility with existing classNames
        terracotta: '#C96A28',
        primary: '#C96A28',
        secondary: '#8B5E3C',
        warmBg: '#FAF7F2',
        beige: '#E8DCCF',
        accent: '#6BA368',
        secondaryBg: '#E8DCCF',
        accentGreen: '#6BA368',
        brandDarkText: '#2D2A26',
        brandLightText: '#6B5B4A',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 4px 20px -2px rgba(201, 106, 40, 0.10), 0 2px 8px -1px rgba(201, 106, 40, 0.05)',
        glow: '0 0 15px rgba(201, 106, 40, 0.18)',
      }
    },
  },
  plugins: [],
}
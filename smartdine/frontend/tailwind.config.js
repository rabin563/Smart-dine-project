/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#f59e0b',
          hover: '#d97706',
        },
        dark: {
          bg: '#0f172a',
          card: 'rgba(30, 41, 59, 0.7)',
        }
      },
      fontFamily: {
        urbanist: ['Urbanist', 'Inter', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      borderWidth: {
        '1': '1px',
      }
    },
  },
  plugins: [],
}

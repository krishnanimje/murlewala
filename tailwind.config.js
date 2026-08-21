/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        crimson: '#3D0C11',
        amber: '#E5A93B',
        offwhite: '#FCFBF7',
      },
      fontFamily: {
        cinzel: ['"Cinzel Decorative"', 'serif'],
        montserrat: ['Montserrat', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

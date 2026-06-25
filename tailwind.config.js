/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#0f172a',
        darkBgDeep: '#020617',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}

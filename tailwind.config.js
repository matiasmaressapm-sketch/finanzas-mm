/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        coral: '#EB2E00',
        electric: '#2C09FF',
        ink: '#0d0d0d',
        graphite: '#1a1a1a',
      },
    },
  },
  plugins: [],
}

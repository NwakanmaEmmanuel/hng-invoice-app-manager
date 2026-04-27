/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        purple: {
          DEFAULT: '#7C5DFA',
          hover:   '#9277FF',
        },
        navy: {
          DEFAULT: '#1E2139',
          light:   '#252945',
          dark:    '#141625',
          card:    '#1E2139',
        },
        gray: {
          body:    '#F8F8FB',
          line:    '#DFE3FA',
          muted:   '#888EB0',
          label:   '#7E88C3',
        },
        status: {
          paid:    '#33D69F',
          pending: '#FF8F00',
          draft:   '#373B53',
          'draft-dark': '#DFE3FA',
        },
      },
      fontFamily: {
        sans: ['"League Spartan"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

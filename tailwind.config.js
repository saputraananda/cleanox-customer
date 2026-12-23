/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      colors: {
        cleanox: {
          navy: '#0B2F52',
          'navy-deep': '#071F38',
          'navy-light': '#10426F',
          ink: '#0F2A44',
          muted: '#5B6B7F',
          sheet: '#F4F7FB',
          line: '#E3E9F1',
          lime: '#7CC23A',
        },
      },
    },
  },
  plugins: [],
};

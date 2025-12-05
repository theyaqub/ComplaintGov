/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1e3a5f',
          light: '#2d5278',
          dark: '#152840',
        },
        saffron: {
          DEFAULT: '#ff9933',
          light: '#ffb366',
        },
        green: {
          DEFAULT: '#138808',
          light: '#1ba612',
        },
      },
    },
  },
  plugins: [],
};

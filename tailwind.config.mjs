/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        ink: '#1A1A1A',
        muted: '#595959',
        line: '#E5E5E5',
        surface: '#FAFAFA',
        shopee: {
          DEFAULT: '#EE4D2D',
          hover: '#D73211',
        },
        pinterest: {
          DEFAULT: '#E60023',
          hover: '#AD081B',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};

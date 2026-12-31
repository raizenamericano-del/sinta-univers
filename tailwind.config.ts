import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#07030f',
        deep: '#0d0620',
        plum: '#170a30',
        nebula: '#2a1150',
        blush: '#ffb7d5',
        rose: '#ff7ec2',
        lav: '#c9a7ff',
        gold: '#ffe6a7'
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif']
      }
    }
  },
  plugins: []
};
export default config;

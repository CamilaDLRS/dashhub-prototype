/** Tailwind configuration with Addiante brand colors */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: 'rgb(166, 220, 110)',
          blue: 'rgb(50, 74, 109)',
        },
        gray: {
          dark: 'rgb(84, 86, 91)',
          light: 'rgb(246, 246, 246)'
        }
      }
    }
  },
  plugins: []
};

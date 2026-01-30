/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Atlassian design system brand colors
        brand: {
          50: '#E6FCFF',
          100: '#B3F5FF',
          200: '#66D9EF',
          300: '#1FA1C1',
          400: '#007BA5',
          500: '#005A82',
          600: '#00405F',
          700: '#002A3E',
          800: '#001A26',
          900: '#000F17',
        },
        // Semantic colors for JIRA issue statuses
        status: {
          new: '#6554C0',
          inProgress: '#0052CC',
          done: '#00875A',
        },
        // Priority colors
        priority: {
          highest: '#FF5630',
          high: '#FF8B00',
          medium: '#FFAB00',
          low: '#36B37E',
          lowest: '#00B8D9',
        },
      },
      spacing: {
        '72': '18rem',
        '84': '21rem',
        '96': '24rem',
      },
    },
  },
  plugins: [],
};

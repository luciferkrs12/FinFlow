/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#4F46E5', // Indigo
          dark: '#111827',  // Dark Slate
        },
        sidebar: '#FFFFFF',
        background: '#F9FAFB',
        accent: '#EEF2FF',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      backgroundImage: {
        'dashboard-gradient': 'linear-gradient(to bottom right, #F9FAFB, #FFFFFF)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
  darkMode: 'class',
}

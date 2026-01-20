/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#dc2626',
          dark: '#991b1b',
        },
        secondary: {
          DEFAULT: '#1f2937',
          light: '#374151',
        },
        accent: '#f59e0b',
      },
      backgroundImage: {
        'motor-gradient': 'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
      },
    },
  },
  plugins: [],
}
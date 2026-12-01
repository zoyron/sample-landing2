/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#0d1b2a',
          light: '#1b263b',
        },
        'amber-gold': {
          DEFAULT: '#c9a87c',
          light: '#d4b896',
        },
        cream: {
          DEFAULT: '#f5f0e8',
          muted: '#a69d92',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Cormorant Garamond', 'serif'],
        sans: ['var(--font-dm-sans)', 'DM Sans', 'sans-serif'],
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.23, 1, 0.32, 1) both',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
}

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core brand tokens (backward-compatible)
        primary: '#6B1A1A',
        secondary: '#D4A5A5',
        background: '#F5EFE6',
        text: '#1C1C1C',
        accent: '#C9A84C',
        // Extended Gujarati palette
        maroon: {
          DEFAULT: '#6B1A1A',
          light: '#8B2E2E',
          dark: '#3D0A0A',
          deep: '#2A0808',
        },
        wine: '#7A1515',
        gold: {
          DEFAULT: '#C9A84C',
          light: '#E8C97A',
          dark: '#A07830',
          pale: '#F2E4B8',
        },
        ivory: '#F5EFE6',
        sand: '#E8DDD0',
        lotus: '#D4A5A5',
        olive: '#6B6B3A',
        bronze: '#7B5B3A',
        charcoal: '#1C1C1C',
        cream: '#FAF6F0',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'],
      },
      animation: {
        'fade-in-up': 'fadeInUp 1s ease-out forwards',
        'subtle-zoom': 'subtleZoom 14s ease-in-out infinite alternate',
        'float': 'float 7s ease-in-out infinite',
        'shimmer': 'shimmer 3s linear infinite',
        'lotus-pulse': 'lotusPulse 5s ease-in-out infinite',
        'particle': 'particleFloat 9s ease-in-out infinite',
        'marquee': 'marquee 30s linear infinite',
        'spin-slow': 'spin 25s linear infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        subtleZoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.08)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-16px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-500px 0' },
          '100%': { backgroundPosition: '500px 0' },
        },
        lotusPulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.15' },
          '50%': { transform: 'scale(1.06)', opacity: '0.28' },
        },
        particleFloat: {
          '0%, 100%': { transform: 'translateY(0) translateX(0)', opacity: '0.5' },
          '33%': { transform: 'translateY(-35px) translateX(12px)', opacity: '0.9' },
          '66%': { transform: 'translateY(-18px) translateX(-8px)', opacity: '0.7' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      boxShadow: {
        'gold': '0 4px 25px rgba(201, 168, 76, 0.35)',
        'gold-lg': '0 8px 50px rgba(201, 168, 76, 0.4)',
        'maroon': '0 4px 25px rgba(107, 26, 26, 0.25)',
        'luxury': '0 8px 60px rgba(0, 0, 0, 0.12)',
        'card': '0 2px 20px rgba(0, 0, 0, 0.07)',
        'card-hover': '0 12px 40px rgba(107, 26, 26, 0.15)',
      },
      letterSpacing: {
        'heritage': '0.25em',
        'royal': '0.4em',
      },
      backgroundImage: {
        'gradient-gold': 'linear-gradient(135deg, #C9A84C 0%, #E8C97A 50%, #C9A84C 100%)',
        'gradient-maroon': 'linear-gradient(135deg, #6B1A1A 0%, #8B2E2E 50%, #3D0A0A 100%)',
        'gradient-heritage': 'linear-gradient(180deg, #F5EFE6 0%, #E8DDD0 100%)',
      },
    },
  },
  plugins: [],
}

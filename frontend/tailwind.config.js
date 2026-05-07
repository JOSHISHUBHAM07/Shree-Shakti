/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#B11226",
        secondary: "#E8AEB7",
        background: "#F8F4F1",
        text: "#2B2B2B",
        accent: "#D4AF37",
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'Poppins', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'], // Assuming a script font for the logo
      },
      animation: {
        'fade-in-up': 'fadeInUp 1s ease-out forwards',
        'subtle-zoom': 'subtleZoom 10s linear infinite alternate',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        subtleZoom: {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.05)' },
        }
      }
    },
  },
  plugins: [],
}

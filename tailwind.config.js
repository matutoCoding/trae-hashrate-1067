/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        forest: {
          50: "#F0F7F0",
          100: "#DCEFDC",
          200: "#B8DFB8",
          300: "#8ECF8E",
          400: "#62BA62",
          500: "#4CAF50",
          600: "#1A5D1A",
          700: "#144A14",
          800: "#103810",
          900: "#0B260B",
        },
        wood: {
          50: "#F7F3F0",
          100: "#E8DDD4",
          200: "#D1BCA9",
          300: "#B8977E",
          400: "#A37656",
          500: "#5D4037",
          600: "#4E352E",
          700: "#3E2A25",
          800: "#2F1F1C",
          900: "#1F1412",
        },
        osmanthus: {
          400: "#FFC94A",
          500: "#FFB300",
          600: "#E69A00",
        },
      },
      fontFamily: {
        sans: ['"Source Han Sans CN"', '"Noto Sans SC"', '"PingFang SC"', 'system-ui', 'sans-serif'],
        serif: ['"Source Han Serif CN"', '"Noto Serif SC"', '"SimSun"', 'serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      backgroundImage: {
        'wood-grain': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Cg fill='%235d4037' fill-opacity='0.03'%3E%3Cpath d='M0 20 Q25 15 50 20 T100 20' stroke='%235d4037' stroke-opacity='0.06' fill='none'/%3E%3Cpath d='M0 40 Q25 35 50 40 T100 40' stroke='%235d4037' stroke-opacity='0.04' fill='none'/%3E%3Cpath d='M0 60 Q25 55 50 60 T100 60' stroke='%235d4037' stroke-opacity='0.05' fill='none'/%3E%3Cpath d='M0 80 Q25 75 50 80 T100 80' stroke='%235d4037' stroke-opacity='0.03' fill='none'/%3E%3C/g%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};

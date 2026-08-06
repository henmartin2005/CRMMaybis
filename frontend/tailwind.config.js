/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B0C10",
          900: "#12141C",
          800: "#1A1D27",
          700: "#262A38",
          600: "#3A3F52",
          500: "#5B6178",
          400: "#8A90A3",
          300: "#B7BBC9",
        },
        brand: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          400: "#5C7CFA",
          500: "#3D5AFE",
          600: "#2F46E0",
          700: "#2536AD",
        },
        surface: "#F6F7FA",
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 18, 27, 0.06), 0 1px 1px rgba(16,18,27,0.04)",
        panel: "0 4px 24px rgba(16, 18, 27, 0.08)",
      },
      borderRadius: {
        xl2: "1rem",
      },
    },
  },
  plugins: [],
};

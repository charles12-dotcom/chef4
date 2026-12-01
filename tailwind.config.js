// tailwind.config.js – CHEF4 design system
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        warmIvory: "#FFF9F0",
        pureWhite: "#FFFFFF",
        softBeige: "#F1E9DF",
        warmCoral: "#E86F45",
        naturalGreen: "#293D32",
        softCharcoal: "#292725",
        mutedGrey: "#77736D",
        // aliases for convenience
        primary: "#E86F45",
        secondary: "#293D32",
        background: "#FFF9F0",
        surface: "#FFFFFF",
        surfaceSecondary: "#F1E9DF",
        textPrimary: "#292725",
        textSecondary: "#77736D"
      },
      borderColor: {
        default: "#E8E0D5"
      }
    }
  },
  plugins: []
};
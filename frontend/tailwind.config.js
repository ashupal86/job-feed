/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17221d",
        muted: "#6d7972",
        canvas: "#f8f8f6",
        leaf: "#c5f36b",
      },
      boxShadow: {
        soft: "0 12px 40px rgba(23, 34, 29, 0.06)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

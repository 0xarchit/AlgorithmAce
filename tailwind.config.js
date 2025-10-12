/** @type {import('tailwindcss').Config} */
export default {
  content: ["./popup.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        leetcode: {
          dark: "#1a1a1a",
          darker: "#0f0f0f",
          orange: "#FFA116",
          easy: "#00B8A3",
          medium: "#FFC01E",
          hard: "#EF4743",
        },
      },
    },
  },
  plugins: [],
};

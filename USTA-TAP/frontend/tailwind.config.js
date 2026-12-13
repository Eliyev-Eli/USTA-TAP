/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: { fontFamily: { sans: ["DM Sans", "sans-serif"], display: ["Manrope", "sans-serif"] }, colors: { ink: "#102b46", accent: "#e97843", mist: "#f4f6f8" } } },
  plugins: []
};

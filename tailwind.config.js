/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ets: { orange: "#FF6A00", dark: "#111111" },
      },
    },
  },
  plugins: [],
};

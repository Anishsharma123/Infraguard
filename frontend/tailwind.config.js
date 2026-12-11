
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#6366f1",
          dark: "#4f46e5",
        },
        dashboard: {
          background: "#09090b",
          surface: "#18181b",
          border: "#27272a",
        },
      },
    },
  },
  plugins: [],
};

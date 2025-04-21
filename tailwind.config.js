module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      animation: {
        glow: ["pulse 2s infinite","animate-glow shadow-md shadow-white"]
      },
    },
  },
  plugins: [],
};

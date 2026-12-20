import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#713BA7",
        "primary-soft": "#8C55BC",
        "primary-tint": "#F3EBFB",
        navy: "#172A49",
        ink: "#17243A",
        muted: "#657185",
        turquoise: "#39C5C9",
        "turquoise-soft": "#C9F0EF",
        pink: "#F49BC5",
        "pink-soft": "#FCE5F0",
        yellow: "#FFD95B",
        "blue-soft": "#C9E9F8",
        cream: "#FFF9EF",
        line: "#EAEAF0",
      },
      fontFamily: {
        sans: ["Vazirmatn", "Tahoma", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "1.25rem",
      },
      boxShadow: {
        soft: "0 8px 24px -12px rgba(23, 42, 73, 0.16)",
        lift: "0 16px 40px -20px rgba(23, 42, 73, 0.28)",
      },
      container: {
        center: true,
        padding: "1rem",
        screens: { "2xl": "1320px" },
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        "slide-in": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(0)" },
        },
        "pop": {
          "0%": { transform: "scale(0.85)" },
          "60%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)" },
        },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "fade-in": "fade-in 0.35s ease-out both",
        "slide-in": "slide-in 0.3s ease-out both",
        pop: "pop 0.3s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;

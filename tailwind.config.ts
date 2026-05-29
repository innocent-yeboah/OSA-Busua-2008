import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      colors: {
        // Old Skull Association brand
        brand: {
          // Deep heritage blue
          50: "#EEF2F7",
          100: "#D5DEEB",
          200: "#ADBED7",
          300: "#7E97BC",
          400: "#4F71A0",
          500: "#2F5283",
          600: "#1E3A5F", // primary
          700: "#182F4D",
          800: "#11233B",
          900: "#0B182A",
        },
        accent: {
          // Living green — growth, welfare, hope
          50: "#ECF6ED",
          100: "#D0EAD3",
          200: "#A2D5AA",
          300: "#73C081",
          400: "#4DA85F",
          500: "#2E7D32", // primary accent
          600: "#256628",
          700: "#1C4F1F",
          800: "#143816",
          900: "#0B210D",
        },
        warm: {
          gold: "#E4B459",
          coral: "#E27D60",
          cream: "#FAF6EE",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        display: [
          "Nunito",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        "2xl": "1.25rem",
      },
      boxShadow: {
        soft: "0 4px 24px -8px rgba(30, 58, 95, 0.12)",
        card: "0 1px 2px rgba(30, 58, 95, 0.06), 0 4px 16px -4px rgba(30, 58, 95, 0.08)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "ken-burns": "kenBurns 24s ease-in-out infinite alternate",
        "polaroid-1": "polaroid1 1.1s 0.15s cubic-bezier(.2,.9,.2,1.1) both",
        "polaroid-2": "polaroid2 1.1s 0.35s cubic-bezier(.2,.9,.2,1.1) both",
        "polaroid-3": "polaroid3 1.1s 0.55s cubic-bezier(.2,.9,.2,1.1) both",
        "underline-draw": "underlineDraw 1s 0.7s ease-out both",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        kenBurns: {
          "0%":   { transform: "scale(1) translate3d(0,0,0)" },
          "100%": { transform: "scale(1.08) translate3d(-1.5%, -1%, 0)" },
        },
        polaroid1: {
          "0%":   { opacity: "0", transform: "translate3d(40px, -30px, 0) rotate(0deg)" },
          "100%": { opacity: "1", transform: "translate3d(0,0,0) rotate(-7deg)" },
        },
        polaroid2: {
          "0%":   { opacity: "0", transform: "translate3d(-30px, 40px, 0) rotate(0deg)" },
          "100%": { opacity: "1", transform: "translate3d(0,0,0) rotate(4deg)" },
        },
        polaroid3: {
          "0%":   { opacity: "0", transform: "translate3d(50px, 50px, 0) rotate(0deg)" },
          "100%": { opacity: "1", transform: "translate3d(0,0,0) rotate(-3deg)" },
        },
        underlineDraw: {
          "0%":   { transform: "scaleX(0)", transformOrigin: "left center" },
          "100%": { transform: "scaleX(1)", transformOrigin: "left center" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

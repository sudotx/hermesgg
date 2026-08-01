/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "system-ui", "sans-serif"],
        display: ["Fredoka", "Manrope", "system-ui", "sans-serif"],
      },
      colors: {
        hg: {
          bg: "#0B0D10",
          bg2: "#10151A",
          surface: "#14171C",
          surface2: "#0F1216",
          surface3: "#0C0F13",
          line: "#23272F",
          line2: "#262B33",
          line3: "#2A2F38",
          text: "#EDEFF1",
          muted: "#8B929B",
          dim: "#6E757E",
          gold: "#FFD600",
          green: "#2FFF8A",
          purple: "#5B4FFF",
        },
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "accordion-down": {
          from: { height: "0px" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0px" },
        },
        slide: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-100%)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.8s ease-out forwards",
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
		'spin-slow': 'spin 8s linear infinite',
        slide: "slide 20s linear infinite",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: ["light", "dark", "cupcake"], // pick themes
  },
};

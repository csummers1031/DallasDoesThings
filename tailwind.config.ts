import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#09090b", // zinc-950
          raised: "#111114",
          card: "#141419",
          edge: "#26262e",
        },
        neon: {
          teal: "#2dd4bf",
          tealBright: "#5eead4",
          indigo: "#818cf8",
          indigoDeep: "#6366f1",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      maxWidth: {
        site: "80rem",
      },
      boxShadow: {
        "neon-teal": "0 0 24px -6px rgba(45, 212, 191, 0.35)",
        "neon-indigo": "0 0 24px -6px rgba(99, 102, 241, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;

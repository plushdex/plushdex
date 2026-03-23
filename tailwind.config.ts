import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "system-ui", "sans-serif"],
        serif: ["Fraunces", "Georgia", "serif"],
      },
      colors: {
        pdx: {
          bg: "#F7F6F3",
          card: "#FFFFFF",
          "card-alt": "#FAF9F6",
          border: "#E8E6E1",
          "border-light": "#F0EEEA",
          text: "#1C1B18",
          "text-md": "#5C5A54",
          "text-lt": "#8E8C86",
          accent: "#C84432",
          "accent-bg": "#FDF2EF",
          "accent-hover": "#B33D2E",
          green: "#2D8A55",
          "green-bg": "#EEF8F2",
          blue: "#4A7FBA",
          "blue-bg": "#EDF4FB",
          gold: "#B8860B",
          "gold-bg": "#FBF6EB",
          purple: "#7B5EA7",
          "purple-bg": "#F3EFF8",
        },
      },
      borderRadius: {
        card: "12px",
      },
      maxWidth: {
        content: "820px",
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Main Site Colors (Aapke purane colors)
        darkBg: "#0f172a",
        primaryNeon: "#00f6ff",
        glassBorder: "rgba(255, 255, 255, 0.1)",
        // ... aapke existing colors
        streak: "#34d399", // emerald-400
        xp: "#fbbf24",     // amber-400
        "sys-error": "#ef4444", // red-500

        // Admin Base Colors
        admin: {
          base: "#0F1420",
          sidebar: "#151B2C",
          card: "#1A2233",
          border: "#2A3347",
          hover: "#20283C",
          editor: "#0A0E17",
        },
        // Admin Text
        text: {
          primary: "#E8ECF4",
          muted: "#8A93A8",
        },
        // Functional/Status Colors
        status: {
          draftBg: "#3A3420",
          draftText: "#F4C542",
          pubBg: "#1A3A2C",
          pubText: "#3FBF7F",
          errorBg: "#3A2020",
          errorText: "#E85D5D",
          infoBg: "#1A2A3A",
          infoText: "#4F9DDE",
        },
        // Actions
        action: {
          primary: "#4F9DDE",
          danger: "#E85D5D",
          drag: "#5A6478",
        }
      },
      backgroundImage: {
        // Aapka custom glass gradient
        'glass-gradient': "linear-gradient(to bottom right, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01))",
      }
    },
  },
  plugins: [require('@tailwindcss/typography'),],
};
export default config;
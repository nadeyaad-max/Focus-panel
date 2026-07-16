import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        panel: {
          bg: "#14171C",
          surface: "#1C2128",
          surface2: "#232830",
          border: "#2C323C",
          text: "#E8E6E1",
          muted: "#8B93A1",
        },
        amber: {
          DEFAULT: "#E8A33D",
          dim: "#8C6A34",
        },
        teal: {
          DEFAULT: "#4FB0A5",
          dim: "#356B65",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        body: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        panel: "10px",
      },
    },
  },
  plugins: [],
};
export default config;

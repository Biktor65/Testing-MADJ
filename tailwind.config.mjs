/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0F0F0E",
          soft: "#1C1C1A",
        },
        paper: {
          DEFAULT: "#F5F2EC",
          warm: "#EDE8DF",
          white: "#FAFAF8",
        },
        accent: {
          DEFAULT: "#C8412B",
          hover: "#A8331F",
          light: "#F4EAE7",
        },
        muted: "#7A7567",
        border: "#DDD8CE",
      },
      fontFamily: {
        serif: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
        mono: ["'DM Mono'", "monospace"],
      },
      fontSize: {
        "display-xl": ["clamp(2.5rem, 6vw, 5rem)", { lineHeight: "1.05", letterSpacing: "-0.03em" }],
        "display-lg": ["clamp(2rem, 4vw, 3.5rem)", { lineHeight: "1.1", letterSpacing: "-0.025em" }],
        "display-md": ["clamp(1.5rem, 3vw, 2.5rem)", { lineHeight: "1.15", letterSpacing: "-0.02em" }],
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
      },
      maxWidth: {
        prose: "68ch",
        site: "1280px",
      },
      typography: (theme) => ({
        editorial: {
          css: {
            "--tw-prose-body": theme("colors.ink.DEFAULT"),
            "--tw-prose-headings": theme("colors.ink.DEFAULT"),
            "--tw-prose-links": theme("colors.accent.DEFAULT"),
            "--tw-prose-bold": theme("colors.ink.DEFAULT"),
            "--tw-prose-quotes": theme("colors.ink.soft"),
            "--tw-prose-quote-borders": theme("colors.accent.DEFAULT"),
            "--tw-prose-hr": theme("colors.border"),
            fontFamily: theme("fontFamily.sans").join(", "),
            fontSize: "1.0625rem",
            lineHeight: "1.75",
            "h1, h2, h3, h4": {
              fontFamily: theme("fontFamily.serif").join(", "),
              fontWeight: "700",
            },
            h2: { fontSize: "1.75rem", marginTop: "2.5rem" },
            h3: { fontSize: "1.375rem" },
            blockquote: {
              fontFamily: theme("fontFamily.serif").join(", "),
              fontStyle: "italic",
              fontSize: "1.2rem",
              paddingLeft: "1.5rem",
              borderLeftWidth: "3px",
            },
            a: { textDecorationColor: theme("colors.accent.DEFAULT") },
          },
        },
      }),
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

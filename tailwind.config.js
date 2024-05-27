/** @type {import('tailwindcss').Config} */
const plugin = require("tailwindcss/plugin");

const Myclass = plugin(function ({ addUtilities }) {
  addUtilities({
    ".my-rotate-y-180": {
      transform: "rotateY(180deg)",
    },
    ".my-rotate-y-0": {
      transform: "rotateY(0)",
    },
    ".preserve-3d": {
      transformStyle: "preserve-3d",
    },
    ".perspective": {
      perspective: "1000px",
    },
    ".backface-hidden": {
      backfaceVisibility: "hidden",
    },
  });
});

module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        // Primary
        primary: "var(--color-primary)",
        "primary-light": "var(--color-primary-light)",
        "primary-content": "var(--color-primary-content)",
        // Secondary
        secondary: "var(--color-secondary)",
        "secondary-light": "var(--color-secondary-light)",
        "secondary-content": "var(--color-secondary-content)",
        // Neutral
        neutral: "var(--color-neutral)",
        "neutral-content": "var(--color-neutral-content)",
        // Dim
        dim: "var(--color-dim)",
        "dim-light": "var(--color-dim-light)",
        "dim-content": "var(--color-dim-content)",
        // Accent
        accent: "var(--color-accent)",
        "accent-light": "var(--color-accent-light)",
        "accent-content": "var(--color-accent-content)",
        // Base
        "base-100": "var(--color-base-100)",
        "base-200": "var(--color-base-200)",
        "base-300": "var(--color-base-300)",
        "base-content": "var(--color-base-content)",
      },
    },
    colors: {},
    borderRadius: {
      none: "0",
      btn: "var(--rounded-btn)",
    },
  },
  plugins: [Myclass],
};

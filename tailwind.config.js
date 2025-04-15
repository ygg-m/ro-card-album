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
        primary: {
          DEFAULT: "rgb(var(--color-primary) / <alpha-value>)",
          light: "rgb(var(--color-primary-light) / <alpha-value>)",
          content: "rgb(var(--color-primary-content) / <alpha-value>)",
        },
        // Secondary
        secondary: {
          DEFAULT: "rgb(var(--color-secondary) / <alpha-value>)",
          light: "rgb(var(--color-secondary-light) / <alpha-value>)",
          content: "rgb(var(--color-secondary-content) / <alpha-value>)",
        },
        // Neutral
        neutral: {
          DEFAULT: "rgb(var(--color-neutral) / <alpha-value>)",
          content: "rgb(var(--color-neutral-content) / <alpha-value>)",
        },
        // Dim
        dim: {
          DEFAULT: "rgb(var(--color-dim) / <alpha-value>)",
          light: "rgb(var(--color-dim-light) / <alpha-value>)",
          content: "rgb(var(--color-dim-content) / <alpha-value>)",
        },
        // Accent
        hover: {
          DEFAULT: "rgb(var(--color-hover) / <alpha-value>)",
          light: "rgb(var(--color-hover-light) / <alpha-value>)",
          content: "rgb(var(--color-hover-content) / <alpha-value>)",
        },
        // Base
        base: {
          100: "rgb(var(--color-base-100) / <alpha-value>)",
          200: "rgb(var(--color-base-200) / <alpha-value>)",
          300: "rgb(var(--color-base-300) / <alpha-value>)",
          content: "rgb(var(--color-base-content) / <alpha-value>)",
        },
      },
      borderRadius: {
        none: "0",
        btn: "var(--rounded-btn)",
        "card-sm": "0.25rem 0.25rem 0.5rem 0.5rem",
      },
    },
  },
  plugins: [Myclass],
};

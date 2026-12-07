const color = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;
// Fixed-alpha tokens; must match the alpha in src/core/theme/tokens.ts.
const colorWithAlpha = (name, alpha) => `rgb(var(--color-${name}) / ${alpha})`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: color("background"),
        surface: color("surface"),
        foreground: color("foreground"),
        "foreground-secondary": colorWithAlpha("foreground-secondary", 0.6),
        "foreground-tertiary": colorWithAlpha("foreground-tertiary", 0.3),
        "foreground-quaternary": colorWithAlpha("foreground-quaternary", 0.18),
        border: color("border"),
        primary: color("primary"),
        "primary-foreground": color("primary-foreground"),
        danger: color("danger"),
        social: color("social"),
        "social-foreground": color("social-foreground"),
        input: color("input"),
        "input-border": color("input-border"),
        "input-placeholder": color("input-placeholder"),
        "card-matches": color("card-matches"),
        "card-monthly": color("card-monthly"),
        "card-city": color("card-city"),
        "card-foreground": color("card-foreground"),
      },
      fontFamily: {
        sans: ["Inter"],
      },
    },
  },
  plugins: [],
};

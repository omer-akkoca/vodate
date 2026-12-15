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
        "app-card": color("app-card"),
        foreground: color("foreground"),
        "foreground-secondary": color("foreground-secondary"),
        "foreground-tertiary": color("foreground-tertiary"),
        "foreground-quaternary": colorWithAlpha("foreground-quaternary", 0.18),
        border: color("border"),
        // Per-scheme alpha comes from --color-separator-alpha (src/core/theme/cssVars.ts).
        separator: "rgb(var(--color-separator) / var(--color-separator-alpha))",
        primary: color("primary"),
        "primary-foreground": color("primary-foreground"),
        danger: color("danger"),
        "input-bg": color("input-bg"),
        "input-border": color("input-border"),
        "input-text": color("input-text"),
        "input-placeholder": color("input-placeholder"),
        "input-label": color("input-label"),
        "input-icon-prefix": color("input-icon-prefix"),
        "input-icon-suffix": color("input-icon-suffix"),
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

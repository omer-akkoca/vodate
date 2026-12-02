const color = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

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
        muted: color("muted"),
        border: color("border"),
        primary: color("primary"),
        "primary-foreground": color("primary-foreground"),
        danger: color("danger"),
      },
      fontFamily: {
        sans: ["Inter"],
      },
    },
  },
  plugins: [],
};

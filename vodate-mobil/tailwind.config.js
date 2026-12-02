const { platformSelect } = require("nativewind/theme");

/**
 * Colors resolve to CSS variables. Their values come from
 * src/core/theme/tokens.ts and are applied per color scheme by ThemeProvider.
 */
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
        // Platform-native system fonts: SF Pro on iOS, Roboto on Android.
        // Weights come from font-* weight classes; no custom fonts are loaded.
        sans: platformSelect({
          ios: "System",
          android: "sans-serif",
          default: "System",
        }),
      },
    },
  },
  plugins: [],
};

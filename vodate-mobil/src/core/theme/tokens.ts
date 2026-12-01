export type ColorScheme = "light" | "dark";

export type ColorToken =
  | "background"
  | "surface"
  | "foreground"
  | "muted"
  | "border"
  | "primary"
  | "primary-foreground"
  | "danger";

export type ColorPalette = Record<ColorToken, string>;

/**
 * Single source of truth for app colors. Tailwind classes (`bg-background`,
 * `text-foreground`, ...) resolve to these through CSS variables, see
 * `ThemeProvider` and `tailwind.config.js`.
 */
export const colors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: "#FFFFFF",
    surface: "#F4F4F5",
    foreground: "#09090B",
    muted: "#71717A",
    border: "#E4E4E7",
    primary: "#208AEF",
    "primary-foreground": "#FFFFFF",
    danger: "#DC2626",
  },
  dark: {
    background: "#09090B",
    surface: "#18181B",
    foreground: "#FAFAFA",
    muted: "#A1A1AA",
    border: "#27272A",
    primary: "#3B9BF2",
    "primary-foreground": "#FFFFFF",
    danger: "#F87171",
  },
};

import { Platform } from "react-native";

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
 * iOS system colors. `primary` = systemBlue, `muted` (sub text) =
 * secondaryLabel flattened onto systemBackground (CSS vars need opaque hex).
 */
const iosColors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: "#FFFFFF",
    surface: "#F2F2F7",
    foreground: "#000000",
    muted: "#8A8A8E",
    border: "#C6C6C8",
    primary: "#007AFF",
    "primary-foreground": "#FFFFFF",
    danger: "#FF3B30",
  },
  dark: {
    background: "#000000",
    surface: "#1C1C1E",
    foreground: "#FFFFFF",
    muted: "#8D8D93",
    border: "#38383A",
    primary: "#0A84FF",
    "primary-foreground": "#FFFFFF",
    danger: "#FF453A",
  },
};

/**
 * Material 3 baseline colors. `primary` / `primary-foreground` = primary /
 * onPrimary, `muted` (sub text) = onSurfaceVariant.
 */
const androidColors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: "#FFFBFE",
    surface: "#F3EDF7",
    foreground: "#1C1B1F",
    muted: "#49454F",
    border: "#CAC4D0",
    primary: "#6750A4",
    "primary-foreground": "#FFFFFF",
    danger: "#B3261E",
  },
  dark: {
    background: "#1C1B1F",
    surface: "#211F26",
    foreground: "#E6E1E5",
    muted: "#CAC4D0",
    border: "#49454F",
    primary: "#D0BCFF",
    "primary-foreground": "#381E72",
    danger: "#F2B8B5",
  },
};

/**
 * Single source of truth for app colors. Tailwind classes (`bg-background`,
 * `text-foreground`, ...) resolve to these through CSS variables, see
 * `ThemeProvider` and `tailwind.config.js`. Every token follows the
 * platform's native defaults.
 */
export const colors: Record<ColorScheme, ColorPalette> =
  Platform.OS === "ios" ? iosColors : androidColors;

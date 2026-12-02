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

const iosColors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: "#FFFFFF",
    surface: "#F2F2F7",
    foreground: "#000000",
    muted: "#8A8A8E",
    border: "#C6C6C8",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF3B30",
  },
  dark: {
    background: "#000000",
    surface: "#1C1C1E",
    foreground: "#FFFFFF",
    muted: "#8D8D93",
    border: "#38383A",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF453A",
  },
};

const androidColors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: "#FFFBFE",
    surface: "#F3EDF7",
    foreground: "#1C1B1F",
    muted: "#49454F",
    border: "#CAC4D0",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#B3261E",
  },
  dark: {
    background: "#1C1B1F",
    surface: "#211F26",
    foreground: "#E6E1E5",
    muted: "#CAC4D0",
    border: "#49454F",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#F2B8B5",
  },
};

export const colors: Record<ColorScheme, ColorPalette> =
  Platform.OS === "ios" ? iosColors : androidColors;

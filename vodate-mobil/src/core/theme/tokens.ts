import { Platform } from "react-native";

export type ColorScheme = "light" | "dark";

export type ColorToken =
  | "background"
  | "surface"
  | "foreground"
  // Text hierarchy (iOS label levels): 60% / 30% / 18% opacity.
  | "foreground-secondary"
  | "foreground-tertiary"
  | "foreground-quaternary"
  | "border"
  | "primary"
  | "primary-foreground"
  | "danger"
  // Social sign-in buttons (Apple / Google / X), scheme-independent:
  // light-theme background with black label.
  | "social"
  | "social-foreground"
  // Text input fields (TextField), platform-independent.
  | "input"
  | "input-border"
  | "input-placeholder"
  // Home cards, scheme-independent: mid-tone pastels with white labels.
  | "card-matches"
  | "card-monthly"
  | "card-city"
  | "card-foreground";

export type ColorPalette = Record<ColorToken, string>;

type SocialToken = "social" | "social-foreground";
type CardToken = Extract<ColorToken, `card-${string}`>;
type InputToken = Extract<ColorToken, `input${string}`>;
type TextToken = Extract<ColorToken, `foreground${string}`>;

// 8-digit hex (#RRGGBBAA): alpha is used as-is in raw RN styles; className
// alpha comes from tailwind.config.js.
const textLight: Record<TextToken, string> = {
  foreground: "#000000",
  "foreground-secondary": "#3C3C4399",
  "foreground-tertiary": "#3C3C434D",
  "foreground-quaternary": "#3C3C432E",
};

const textDark: Record<TextToken, string> = {
  foreground: "#FFFFFF",
  "foreground-secondary": "#EBEBF599",
  "foreground-tertiary": "#EBEBF54D",
  "foreground-quaternary": "#EBEBF52E",
};

const LIGHT_BACKGROUND = "#F6F6F6";

const social: Record<SocialToken, string> = {
  social: LIGHT_BACKGROUND,
  "social-foreground": "#000000",
};

const card: Record<CardToken, string> = {
  "card-matches": "#9B8AE6",
  "card-monthly": "#4FB5A5",
  "card-city": "#F0907A",
  "card-foreground": "#FFFFFF",
};

const inputLight: Record<InputToken, string> = {
  input: "#FFFFFF",
  "input-border": "#E5E5E5",
  "input-placeholder": "#999999",
};

const inputDark: Record<InputToken, string> = {
  input: "#000000",
  "input-border": "#333333",
  "input-placeholder": "#757575",
};

const iosColors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: LIGHT_BACKGROUND,
    surface: "#FFFFFF",
    border: "#797979",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF3B30",
    ...textLight,
    ...inputLight,
    ...social,
    ...card,
  },
  dark: {
    background: "#1C1C1E",
    surface: "#1C1C1E",
    border: "#8D8D93",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF453A",
    ...textDark,
    ...inputDark,
    ...social,
    ...card,
  },
};

const androidColors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: LIGHT_BACKGROUND,
    surface: "#FFFFFF",
    border: "#797979",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#B3261E",
    ...textLight,
    ...inputLight,
    ...social,
    ...card,
  },
  dark: {
    background: "#1C1C1E",
    surface: "#211F26",
    border: "#CAC4D0",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#F2B8B5",
    ...textDark,
    ...inputDark,
    ...social,
    ...card,
  },
};

export const colors: Record<ColorScheme, ColorPalette> =
  Platform.OS === "ios" ? iosColors : androidColors;

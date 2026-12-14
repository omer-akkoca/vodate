export type ColorScheme = "light" | "dark";

export type ColorToken =
  | "background"
  | "surface"
  // Grouped list / card background (iOS secondarySystemGroupedBackground).
  | "app-card"
  | "foreground"
  // Text hierarchy (iOS label levels): 60% / 30% / 18% opacity.
  | "foreground-secondary"
  | "foreground-tertiary"
  | "foreground-quaternary"
  | "border"
  // Hairline list divider (iOS separator); alpha differs per scheme.
  | "separator"
  | "primary"
  | "primary-foreground"
  | "danger"
  // Text input placeholder (TextField); iOS placeholderText, alpha per scheme.
  | "input-placeholder"
  // Home cards, scheme-independent: mid-tone pastels with white labels.
  | "card-matches"
  | "card-monthly"
  | "card-city"
  | "card-foreground";

export type ColorPalette = Record<ColorToken, string>;

type CardToken = Extract<ColorToken, `card-${string}`>;
type InputToken = Extract<ColorToken, `input${string}`>;
type TextToken = Extract<ColorToken, `foreground${string}`>;

// 8-digit hex (#RRGGBBAA): alpha is used as-is in raw RN styles; className
// alpha comes from tailwind.config.js.
const textLight: Record<TextToken, string> = {
  foreground: "#000000",
  "foreground-secondary": "#3C3C4399",
  "foreground-tertiary": "#3C3C434C",
  "foreground-quaternary": "#3C3C432E",
};

const textDark: Record<TextToken, string> = {
  foreground: "#FFFFFF",
  "foreground-secondary": "#EBEBF599",
  "foreground-tertiary": "#EBEBF54C",
  "foreground-quaternary": "#EBEBF52E",
};

const LIGHT_BACKGROUND = "#F2F2F7";

const card: Record<CardToken, string> = {
  "card-matches": "#9B8AE6",
  "card-monthly": "#4FB5A5",
  "card-city": "#F0907A",
  "card-foreground": "#FFFFFF",
};

const inputLight: Record<InputToken, string> = {
  "input-placeholder": "#3C3C434C",
};

const inputDark: Record<InputToken, string> = {
  "input-placeholder": "#EBEBF54C",
};

export const colors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: LIGHT_BACKGROUND,
    surface: "#FFFFFF",
    "app-card": "#FFFFFF",
    border: "#797979",
    separator: "#3C3C4349",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF3B30",
    ...textLight,
    ...inputLight,
    ...card,
  },
  dark: {
    background: "#000000",
    surface: "#1C1C1E",
    "app-card": "#1C1C1E",
    border: "#8D8D93",
    separator: "#54545899",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF453A",
    ...textDark,
    ...inputDark,
    ...card,
  },
};

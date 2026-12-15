export type ColorScheme = "light" | "dark";

export type ColorToken =
  | "background"
  | "surface"
  // Grouped list / card background (iOS secondarySystemGroupedBackground).
  | "app-card"
  | "foreground"
  // Text hierarchy: label / label-secondary / label-tertiary are solid;
  // quaternary keeps an alpha (18%).
  | "foreground-secondary"
  | "foreground-tertiary"
  | "foreground-quaternary"
  | "border"
  // Hairline list divider (iOS separator); alpha differs per scheme.
  | "separator"
  | "primary"
  | "primary-foreground"
  | "danger"
  // Boxed inputs (TextField / SelectField).
  | "input-bg"
  | "input-border"
  | "input-text"
  | "input-placeholder"
  | "input-label"
  | "input-icon-prefix"
  | "input-icon-suffix"
  // Home cards, scheme-independent: mid-tone pastels with white labels.
  | "card-matches"
  | "card-monthly"
  | "card-city"
  | "card-foreground";

export type ColorPalette = Record<ColorToken, string>;

type CardToken = Extract<ColorToken, `card-${string}`>;
type InputToken = Extract<ColorToken, `input${string}`>;
type TextToken = Extract<ColorToken, `foreground${string}`>;

// Neutral base per scheme; input tokens reuse these so shared values are
// defined once.
const neutralLight = {
  background: "#F7F7F5",
  surface: "#FFFFFF",
  border: "#E7E5E4",
  label: "#1C1917",
  labelSecondary: "#57534E",
  labelTertiary: "#736D68",
};

const neutralDark = {
  background: "#0E0E10",
  surface: "#18181B",
  border: "#2A2A2E",
  label: "#F5F5F4",
  labelSecondary: "#A8A29E",
  labelTertiary: "#8F8A85",
};

// 8-digit hex (#RRGGBBAA): alpha is used as-is in raw RN styles; className
// alpha comes from tailwind.config.js.
const textLight: Record<TextToken, string> = {
  foreground: neutralLight.label,
  "foreground-secondary": neutralLight.labelSecondary,
  "foreground-tertiary": neutralLight.labelTertiary,
  "foreground-quaternary": "#3C3C432E",
};

const textDark: Record<TextToken, string> = {
  foreground: neutralDark.label,
  "foreground-secondary": neutralDark.labelSecondary,
  "foreground-tertiary": neutralDark.labelTertiary,
  "foreground-quaternary": "#EBEBF52E",
};

const card: Record<CardToken, string> = {
  "card-matches": "#9B8AE6",
  "card-monthly": "#4FB5A5",
  "card-city": "#F0907A",
  "card-foreground": "#FFFFFF",
};

const inputLight: Record<InputToken, string> = {
  "input-bg": neutralLight.surface,
  "input-border": neutralLight.border,
  "input-text": neutralLight.label,
  "input-placeholder": "#8A847F",
  "input-label": neutralLight.labelSecondary,
  "input-icon-prefix": neutralLight.labelTertiary,
  "input-icon-suffix": neutralLight.labelSecondary,
};

const inputDark: Record<InputToken, string> = {
  "input-bg": neutralDark.surface,
  "input-border": neutralDark.border,
  "input-text": neutralDark.label,
  "input-placeholder": "#78716C",
  "input-label": neutralDark.labelSecondary,
  "input-icon-prefix": neutralDark.labelTertiary,
  "input-icon-suffix": neutralDark.labelSecondary,
};

export const colors: Record<ColorScheme, ColorPalette> = {
  light: {
    background: neutralLight.background,
    surface: neutralLight.surface,
    "app-card": neutralLight.surface,
    border: neutralLight.border,
    separator: "#3C3C4349",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF3B30",
    ...textLight,
    ...inputLight,
    ...card,
  },
  dark: {
    background: neutralDark.background,
    surface: neutralDark.surface,
    "app-card": neutralDark.surface,
    border: neutralDark.border,
    separator: "#54545899",
    primary: "#FF8142",
    "primary-foreground": "#FFFFFF",
    danger: "#FF453A",
    ...textDark,
    ...inputDark,
    ...card,
  },
};

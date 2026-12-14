import type { ColorPalette } from "./tokens";

const HEX_PATTERN = /^#?([0-9a-f]{6})([0-9a-f]{2})?$/i;

const parseHex = (hex: string): RegExpExecArray => {
  const match = HEX_PATTERN.exec(hex);
  if (!match) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return match;
};

/** `#RRGGBB` or `#RRGGBBAA` → `"R G B"` (alpha dropped), the channel format Tailwind's `<alpha-value>` expects. */
export const hexToRgbChannels = (hex: string): string => {
  const value = parseInt(parseHex(hex)[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(" ");
};

/** `#RRGGBBAA` → alpha in 0–1 (2 decimals); `#RRGGBB` → 1. */
export const hexAlpha = (hex: string): number => {
  const alpha = parseHex(hex)[2];
  return alpha ? Math.round((parseInt(alpha, 16) / 255) * 100) / 100 : 1;
};

/** Palette → `{ "--color-<token>": "R G B", "--color-<token>-alpha": "0.6" }`. */
export const paletteToCssVars = (
  palette: ColorPalette,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(palette).flatMap(([token, hex]) => [
      [`--color-${token}`, hexToRgbChannels(hex)],
      [`--color-${token}-alpha`, String(hexAlpha(hex))],
    ]),
  );

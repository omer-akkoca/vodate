import type { ColorPalette } from "./tokens";

/** `#RRGGBB` or `#RRGGBBAA` → `"R G B"` (alpha dropped), the channel format Tailwind's `<alpha-value>` expects. */
export const hexToRgbChannels = (hex: string): string => {
  const match = /^#?([0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(hex);
  if (!match) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(" ");
};

/** Palette → `{ "--color-<token>": "R G B" }`. */
export const paletteToCssVars = (
  palette: ColorPalette,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(palette).map(([token, hex]) => [
      `--color-${token}`,
      hexToRgbChannels(hex),
    ]),
  );

import { useColorScheme as useNativeWindColorScheme } from "nativewind";

import { colors, type ColorPalette, type ColorScheme } from "./tokens";

/**
 * Active color scheme (follows the system) and its palette. Use `colors` only
 * for props that cannot take a className (placeholderTextColor, spinners, ...).
 */
export const useColorScheme = (): {
  scheme: ColorScheme;
  colors: ColorPalette;
} => {
  const { colorScheme } = useNativeWindColorScheme();
  const scheme: ColorScheme = colorScheme === "dark" ? "dark" : "light";
  return { scheme, colors: colors[scheme] };
};

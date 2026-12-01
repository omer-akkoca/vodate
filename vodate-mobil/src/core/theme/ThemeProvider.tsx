import { vars } from "nativewind";
import type { PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";

import { paletteToCssVars } from "./cssVars";
import { colors } from "./tokens";
import { useColorScheme } from "./useColorScheme";

const themeVars = {
  light: vars(paletteToCssVars(colors.light)),
  dark: vars(paletteToCssVars(colors.dark)),
};

/** Applies the active palette as CSS variables to the whole tree. */
export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const { scheme } = useColorScheme();
  return <View style={[styles.root, themeVars[scheme]]}>{children}</View>;
};

const styles = StyleSheet.create({
  root: { flex: 1 },
});

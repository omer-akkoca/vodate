import { colorScheme } from "nativewind";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { useColorScheme } from "@src/core/theme";

import {
  selectThemePreference,
  themeActions,
  type ThemeRootState,
} from "../store/theme.slice";

const useStoredPreference = () =>
  useSelector.withTypes<ThemeRootState>()(selectThemePreference);

/**
 * Applies the saved theme preference to NativeWind and the native appearance.
 * Mount once, inside the store provider.
 */
export const useApplyThemePreference = () => {
  const preference = useStoredPreference();

  useEffect(() => {
    colorScheme.set(preference);
  }, [preference]);
};

/** Dark mode switch: on/off reflects the scheme currently on screen. */
export const useDarkModeToggle = () => {
  const { scheme } = useColorScheme();
  const dispatch = useDispatch();

  return {
    isDark: scheme === "dark",
    setDark: (dark: boolean) =>
      dispatch(themeActions.preferenceChanged(dark ? "dark" : "light")),
  };
};

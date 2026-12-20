import { colorScheme } from "nativewind";
import { useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";

import { useSelectSheetOpener } from "@src/shared/hooks/useSelectSheetOpener";

import {
  optionFromId,
  optionId,
  THEME_OPTIONS,
} from "../lib/preferenceOptions";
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

/** System / light / dark picker: the current choice and a sheet to change it. */
export const useThemePicker = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const preference = useStoredPreference();

  const items = useMemo(
    () =>
      THEME_OPTIONS.map((option, id) => ({
        id,
        name: t(`profile.settings.themeOptions.${option}`),
      })),
    [t],
  );

  const onChange = useCallback(
    (id: number) => {
      const option = optionFromId(THEME_OPTIONS, id);
      if (option) dispatch(themeActions.preferenceChanged(option));
    },
    [dispatch],
  );

  const sheet = useSelectSheetOpener({
    title: t("profile.settings.theme"),
    items,
    isLoading: false,
    searchable: false,
    value: optionId(THEME_OPTIONS, preference),
    onChange,
  });

  return {
    label: t(`profile.settings.themeOptions.${preference}`),
    open: sheet.open,
  };
};

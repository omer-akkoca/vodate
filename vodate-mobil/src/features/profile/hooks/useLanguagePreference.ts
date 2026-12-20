import { getLocales } from "expo-localization";
import { useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";

import { changeLanguage } from "@src/core/i18n";
import { logger } from "@src/core/monitoring/logger";
import { useSelectSheetOpener } from "@src/shared/hooks/useSelectSheetOpener";

import {
  LANGUAGE_OPTIONS,
  optionFromId,
  optionId,
} from "../lib/preferenceOptions";
import { resolveLanguagePreference } from "../lib/resolveLanguagePreference";
import {
  languageActions,
  selectLanguagePreference,
  type LanguageRootState,
} from "../store/language.slice";

const useStoredPreference = () =>
  useSelector.withTypes<LanguageRootState>()(selectLanguagePreference);

/**
 * Applies the saved language preference to i18next. Mount once, inside the
 * store provider.
 */
export const useApplyLanguagePreference = () => {
  const preference = useStoredPreference();

  useEffect(() => {
    const language = resolveLanguagePreference(
      preference,
      getLocales().map((locale) => locale.languageCode),
    );
    changeLanguage(language).catch((error: unknown) => {
      logger.error("profile.changeLanguage failed", error);
    });
  }, [preference]);
};

/** System / Türkçe / English picker: the current choice and a sheet to change it. */
export const useLanguagePicker = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const preference = useStoredPreference();

  const items = useMemo(
    () =>
      LANGUAGE_OPTIONS.map((option, id) => ({
        id,
        name: t(`profile.settings.languageOptions.${option}`),
      })),
    [t],
  );

  const onChange = useCallback(
    (id: number) => {
      const option = optionFromId(LANGUAGE_OPTIONS, id);
      if (option) dispatch(languageActions.preferenceChanged(option));
    },
    [dispatch],
  );

  const sheet = useSelectSheetOpener({
    title: t("profile.settings.language"),
    items,
    isLoading: false,
    searchable: false,
    value: optionId(LANGUAGE_OPTIONS, preference),
    onChange,
  });

  return {
    label: t(`profile.settings.languageOptions.${preference}`),
    open: sheet.open,
  };
};

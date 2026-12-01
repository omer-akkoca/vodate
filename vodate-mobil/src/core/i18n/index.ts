import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import tr from "./locales/tr.json";
import {
  DEFAULT_LANGUAGE,
  resolveLanguage,
  type AppLanguage,
} from "./resolveLanguage";

export const resources = {
  tr: { translation: tr },
  en: { translation: en },
} as const;

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources,
  lng: resolveLanguage(getLocales().map((locale) => locale.languageCode)),
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: "translation",
  interpolation: { escapeValue: false },
  returnNull: false,
});

export const changeLanguage = (language: AppLanguage) =>
  i18n.changeLanguage(language);

export { i18n };
export {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  resolveLanguage,
  type AppLanguage,
} from "./resolveLanguage";

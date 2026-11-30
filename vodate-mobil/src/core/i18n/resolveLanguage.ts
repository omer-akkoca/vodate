export const SUPPORTED_LANGUAGES = ["tr", "en"] as const;

export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: AppLanguage = "tr";

const isSupportedLanguage = (code: string): code is AppLanguage =>
  (SUPPORTED_LANGUAGES as readonly string[]).includes(code);

/**
 * Returns the first supported language from the device's preferred
 * language codes (in order), falling back to the default language.
 */
export const resolveLanguage = (
  languageCodes: readonly (string | null | undefined)[],
): AppLanguage => {
  for (const code of languageCodes) {
    const normalized = code?.toLowerCase();
    if (normalized && isSupportedLanguage(normalized)) {
      return normalized;
    }
  }
  return DEFAULT_LANGUAGE;
};

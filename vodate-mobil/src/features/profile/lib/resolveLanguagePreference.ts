import { resolveLanguage, type AppLanguage } from "@src/core/i18n";

import type { LanguagePreference } from "../types";

/**
 * The language to show: the user's choice, or for "system" the first
 * supported one among the device languages (in order).
 */
export const resolveLanguagePreference = (
  preference: LanguagePreference,
  deviceLanguageCodes: readonly (string | null | undefined)[],
): AppLanguage =>
  preference === "system" ? resolveLanguage(deviceLanguageCodes) : preference;

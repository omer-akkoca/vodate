import type { LanguagePreference, ThemePreference } from "../types";

/**
 * Select sheet rows carry numeric ids; these lists give each preference a
 * fixed id, in display order.
 */
export const THEME_OPTIONS: readonly ThemePreference[] = [
  "system",
  "light",
  "dark",
];

export const LANGUAGE_OPTIONS: readonly LanguagePreference[] = [
  "system",
  "tr",
  "en",
];

/** Select sheet id of an option (its index). */
export const optionId = <T>(options: readonly T[], value: T): number =>
  options.indexOf(value);

/** Option for a select sheet id; `null` for an unknown id. */
export const optionFromId = <T>(options: readonly T[], id: number): T | null =>
  options[id] ?? null;

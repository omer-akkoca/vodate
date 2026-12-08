import { i18n } from "@src/core/i18n";

const activeLanguage = (language?: string): string => language ?? i18n.language;

export type RelativeTimeUnit = "second" | "minute" | "hour";

export interface RelativeTime {
  unit: RelativeTimeUnit;
  value: number;
}

/**
 * Elapsed time for compact labels ("3h"), or `null` once a day has passed
 * and a date should be shown instead. Future dates count as 0 seconds.
 */
export const getShortRelativeTime = (
  date: Date,
  now: Date = new Date(),
): RelativeTime | null => {
  const seconds = Math.max(
    0,
    Math.floor((now.getTime() - date.getTime()) / 1000),
  );
  if (seconds < 60) return { unit: "second", value: seconds };
  if (seconds < 3600)
    return { unit: "minute", value: Math.floor(seconds / 60) };
  if (seconds < 86400)
    return { unit: "hour", value: Math.floor(seconds / 3600) };
  return null;
};

/** "7 Ara" this year, "7 Ara 2025" otherwise. */
export const formatShortDate = (
  date: Date,
  now: Date = new Date(),
  language?: string,
): string =>
  new Intl.DateTimeFormat(activeLanguage(language), {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }),
  }).format(date);

/** "7 Ara 2026". */
export const formatDate = (date: Date, language?: string): string =>
  new Intl.DateTimeFormat(activeLanguage(language), {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

/** "15:24" / "3:24 PM". */
export const formatTime = (date: Date, language?: string): string =>
  new Intl.DateTimeFormat(activeLanguage(language), {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);

/** 0–100 → "%33,3" / "33.3%" (at most one decimal). */
export const formatPercent = (value: number, language?: string): string =>
  new Intl.NumberFormat(activeLanguage(language), {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(value / 100);

/** "12.345" / "12,345". */
export const formatNumber = (value: number, language?: string): string =>
  new Intl.NumberFormat(activeLanguage(language)).format(value);

/** "Aralık" / "December". */
export const formatMonthName = (date: Date, language?: string): string =>
  new Intl.DateTimeFormat(activeLanguage(language), { month: "long" }).format(
    date,
  );

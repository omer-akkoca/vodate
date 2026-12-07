import { useTranslation } from "react-i18next";

import {
  formatDate,
  formatShortDate,
  formatTime,
  getShortRelativeTime,
} from "@src/shared/lib/format";

/** Labels for a tweet's date: compact ("3s") and full ("15:24 · 7 Ara 2026"). */
export const useTweetTime = (tweetedAt: string) => {
  const { t } = useTranslation();
  const date = new Date(tweetedAt);
  const relative = getShortRelativeTime(date);

  return {
    short: relative
      ? t(`explore.tweet.relative.${relative.unit}`, { count: relative.value })
      : formatShortDate(date),
    full: `${formatTime(date)} · ${formatDate(date)}`,
  };
};

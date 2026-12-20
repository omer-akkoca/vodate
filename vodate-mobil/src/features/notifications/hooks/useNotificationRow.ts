import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { formatShortDate, getShortRelativeTime } from "@src/shared/lib/format";

import { notificationRoute } from "../lib/notificationRoute";
import type { AppNotification } from "../types";

/** Text, time label and tap target of a list row. */
export const useNotificationRow = (notification: AppNotification) => {
  const { t } = useTranslation();
  const { type, actor, event } = notification;

  const date = new Date(notification.createdAt);
  const relative = getShortRelativeTime(date);
  const time = relative
    ? t(`notifications.relative.${relative.unit}`, { count: relative.value })
    : formatShortDate(date);

  const username = actor?.username ?? t("notifications.someone");
  const text =
    type === "new_event"
      ? event?.title
        ? t("notifications.list.newEventTitled", { title: event.title })
        : t("notifications.list.newEvent")
      : t(`notifications.list.${type}`, { username });

  const route = notificationRoute(type, actor?.id);

  return {
    text,
    time,
    open: route ? () => router.push(route) : undefined,
  };
};

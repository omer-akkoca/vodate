import type { NotificationsCursor, NotificationsPage } from "../types";

/** Page size of `get_notifications`. */
export const NOTIFICATIONS_PAGE_SIZE = 20;

export const getNextNotificationsPage = (
  lastPage: NotificationsPage,
): NotificationsCursor | undefined =>
  lastPage.last && lastPage.rawCount >= NOTIFICATIONS_PAGE_SIZE
    ? lastPage.last
    : undefined;

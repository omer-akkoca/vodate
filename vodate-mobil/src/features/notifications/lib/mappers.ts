import type { z } from "zod";

import {
  notificationTypeSchema,
  type notificationRowSchema,
} from "../schemas/notifications.schema";
import type { AppNotification, NotificationsPage } from "../types";

export type NotificationRow = z.infer<typeof notificationRowSchema>;

/** A list row; `null` for a type this app version doesn't know. */
export const toAppNotification = (
  row: NotificationRow,
): AppNotification | null => {
  const type = notificationTypeSchema.safeParse(row.type);
  if (!type.success) return null;

  return {
    id: row.id,
    type: type.data,
    createdAt: row.created_at,
    isRead: row.is_read,
    actor: row.actor_id
      ? {
          id: row.actor_id,
          username: row.actor_username,
          avatarUrl: row.actor_avatar_url,
        }
      : null,
    event: row.event_id ? { id: row.event_id, title: row.event_title } : null,
  };
};

export const toNotificationsPage = (
  rows: NotificationRow[],
): NotificationsPage => {
  const lastRow = rows.at(-1);
  return {
    items: rows.flatMap((row) => {
      const notification = toAppNotification(row);
      return notification ? [notification] : [];
    }),
    rawCount: rows.length,
    last: lastRow ? { before: lastRow.created_at, beforeId: lastRow.id } : null,
  };
};

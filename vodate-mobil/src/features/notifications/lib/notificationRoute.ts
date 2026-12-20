import type { Href } from "expo-router";

import { pushDataSchema } from "../schemas/notifications.schema";
import type { NotificationType, PushData } from "../types";

/** A push's `data`, or `null` when it isn't one of ours. */
export const parsePushData = (raw: unknown): PushData | null => {
  const result = pushDataSchema.safeParse(raw);
  return result.success ? result.data : null;
};

/** Where a notification leads; `null` when it can't be opened. */
export const notificationRoute = (
  type: PushData["type"] | NotificationType,
  userId?: string | null,
): Href | null => {
  switch (type) {
    case "message_request":
    case "new_message":
    case "request_accepted":
      return userId
        ? { pathname: "/messages/[userId]", params: { userId } }
        : null;
    case "new_event":
      return "/explore";
  }
};

/** Route for a tapped push. */
export const pushRoute = (raw: unknown): Href | null => {
  const data = parsePushData(raw);
  return data ? notificationRoute(data.type, data.userId) : null;
};

/**
 * Whether a push that arrives while the app is open should be shown. A
 * message from the conversation on screen is not: the thread updates itself.
 */
export const shouldPresentPush = (raw: unknown, pathname: string): boolean => {
  const data = parsePushData(raw);
  if (!data?.userId) return true;
  if (data.type !== "new_message" && data.type !== "message_request") {
    return true;
  }
  return pathname !== `/messages/${data.userId}`;
};

import { supabase } from "@src/core/supabase/client";
import type { AppLanguage } from "@src/core/i18n";

import { toNotificationsPage } from "../lib/mappers";
import { notificationRowSchema } from "../schemas/notifications.schema";
import type { NotificationsCursor, NotificationsPage } from "../types";

/** Ties this device's push token to the signed-in user (last one wins). */
export const registerPushToken = async (
  token: string,
  platform: "ios" | "android",
  locale: AppLanguage,
): Promise<void> => {
  const { error } = await supabase.rpc("register_push_token", {
    p_token: token,
    p_platform: platform,
    p_locale: locale,
  });
  if (error) throw error;
};

/** Stops pushes to this device for the signed-in user. */
export const unregisterPushToken = async (token: string): Promise<void> => {
  const { error } = await supabase.rpc("unregister_push_token", {
    p_token: token,
  });
  if (error) throw error;
};

/** One page of the notification list, newest first. */
export const getNotifications = async (
  cursor?: NotificationsCursor,
): Promise<NotificationsPage> => {
  const { data, error } = await supabase.rpc("get_notifications", {
    p_before: cursor?.before,
    p_before_id: cursor?.beforeId,
  });
  if (error) throw error;
  return toNotificationsPage(notificationRowSchema.array().parse(data));
};

export const getUnreadNotificationCount = async (): Promise<number> => {
  const { data, error } = await supabase.rpc("get_unread_notification_count");
  if (error) throw error;
  return data;
};

export const markNotificationsRead = async (): Promise<void> => {
  const { error } = await supabase.rpc("mark_notifications_read");
  if (error) throw error;
};

import { useQuery } from "@tanstack/react-query";

import { getUnreadNotificationCount } from "../api/notifications.api";
import { notificationsKeys } from "./queryKeys";

/** Unread rows of the notification list, for the bell badge. */
export const useUnreadNotificationCount = (): number => {
  const { data } = useQuery({
    queryKey: notificationsKeys.unreadCount(),
    queryFn: getUnreadNotificationCount,
    staleTime: 0,
  });
  return data ?? 0;
};

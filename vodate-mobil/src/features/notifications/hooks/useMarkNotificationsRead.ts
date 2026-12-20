import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { logger } from "@src/core/monitoring/logger";

import { markNotificationsRead } from "../api/notifications.api";
import { notificationsKeys } from "./queryKeys";

/**
 * Marks everything read once the list has been shown. Rows on screen keep
 * their "new" look until the next refresh; only the bell badge clears.
 */
export const useMarkNotificationsRead = (hasUnread: boolean) => {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationKey: notificationsKeys.markRead(),
    mutationFn: markNotificationsRead,
    onSuccess: () => {
      queryClient.setQueryData(notificationsKeys.unreadCount(), 0);
    },
    onError: (error) => {
      logger.error("notifications.markRead failed", error);
    },
  });

  useEffect(() => {
    if (hasUnread) mutate();
  }, [hasUnread, mutate]);
};

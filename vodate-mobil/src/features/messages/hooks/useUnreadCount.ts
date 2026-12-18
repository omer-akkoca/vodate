import { useQuery } from "@tanstack/react-query";

import { getUnreadCount } from "../api/messages.api";
import { messagesKeys } from "./queryKeys";

/** Unread conversations plus waiting requests, for the tab badge. */
export const useUnreadCount = (): number => {
  const { data } = useQuery({
    queryKey: messagesKeys.unreadCount(),
    queryFn: getUnreadCount,
    staleTime: 0,
  });
  return data ?? 0;
};

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { getNotifications } from "../api/notifications.api";
import { getNextNotificationsPage } from "../lib/paging";
import type { NotificationsCursor } from "../types";
import { notificationsKeys } from "./queryKeys";

/** The notification list, loaded page by page. */
export const useNotifications = () => {
  const query = useInfiniteQuery({
    queryKey: notificationsKeys.list(),
    queryFn: ({ pageParam }) => getNotifications(pageParam),
    initialPageParam: undefined as NotificationsCursor | undefined,
    getNextPageParam: getNextNotificationsPage,
    staleTime: 0,
  });

  const notifications = useMemo(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data],
  );

  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isError) {
      void query.fetchNextPage();
    }
  };

  return {
    notifications,
    isLoading: query.isPending,
    isError: query.isError,
    isFetchingNextPage: query.isFetchingNextPage,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    refresh: () => void query.refetch(),
    loadMore,
  };
};

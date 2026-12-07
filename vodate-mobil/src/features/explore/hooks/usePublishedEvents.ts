import { useInfiniteQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";

import { getPublishedEvents } from "../api/explore.api";
import type { EventsCursor } from "../types";
import { exploreKeys } from "./queryKeys";

/** Published events, newest first, loaded page by page. */
export const usePublishedEvents = () => {
  const query = useInfiniteQuery({
    queryKey: exploreKeys.publishedEvents(),
    queryFn: ({ pageParam }) => getPublishedEvents(pageParam),
    initialPageParam: undefined as EventsCursor | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    query;

  const events = useMemo(
    () => data?.pages.flatMap((page) => page.events) ?? [],
    [data],
  );

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const refresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    events,
    isLoading: query.isPending,
    isError: query.isError,
    isFetchingNextPage,
    isRefreshing: query.isRefetching && !isFetchingNextPage,
    loadMore,
    refresh,
  };
};

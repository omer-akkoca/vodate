import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { getConversations } from "../api/messages.api";
import { getNextConversationsPage } from "../lib/paging";
import type { ConversationKind, PageCursor } from "../types";
import { messagesKeys } from "./queryKeys";
import { useUserRefresh } from "./useUserRefresh";

/** One tab of the messages screen, loaded page by page. */
export const useConversations = (kind: ConversationKind) => {
  const query = useInfiniteQuery({
    queryKey: messagesKeys.conversations(kind),
    queryFn: ({ pageParam }) => getConversations(kind, pageParam),
    initialPageParam: undefined as PageCursor | undefined,
    getNextPageParam: getNextConversationsPage,
    staleTime: 0,
  });
  const { isRefreshing, refresh } = useUserRefresh(query.refetch);

  const conversations = useMemo(
    () => query.data?.pages.flat() ?? [],
    [query.data],
  );

  const loadMore = () => {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isError) {
      void query.fetchNextPage();
    }
  };

  return {
    conversations,
    isLoading: query.isPending,
    isError: query.isError,
    isFetchingNextPage: query.isFetchingNextPage,
    isRefreshing,
    refresh,
    loadMore,
  };
};

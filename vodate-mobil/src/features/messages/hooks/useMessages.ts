import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { getMessages } from "../api/messages.api";
import { toThreadItems } from "../lib/messageDates";
import { getNextMessagesPage } from "../lib/paging";
import type { PageCursor } from "../types";
import { messagesKeys } from "./queryKeys";

/**
 * Messages of the thread with `userId`, oldest first with day separators.
 * Nothing is requested until a conversation exists, but a first message being
 * sent already shows up (see useSendMessage).
 */
export const useMessages = (userId: string, conversationId: string | null) => {
  const query = useInfiniteQuery({
    queryKey: messagesKeys.messages(userId),
    queryFn: ({ pageParam }) => {
      if (!conversationId) throw new Error("conversation_not_found");
      return getMessages(conversationId, pageParam);
    },
    initialPageParam: undefined as PageCursor | undefined,
    getNextPageParam: getNextMessagesPage,
    enabled: conversationId !== null,
    staleTime: 0,
  });

  const messages = useMemo(() => query.data?.pages.flat() ?? [], [query.data]);
  const items = useMemo(() => toThreadItems(messages), [messages]);

  const loadOlder = () => {
    if (query.hasNextPage && !query.isFetchingNextPage && !query.isError) {
      void query.fetchNextPage();
    }
  };

  return {
    items,
    /** Newest message from the other user, for marking the thread as read. */
    lastReceivedAt:
      messages.find((message) => !message.isMine)?.createdAt ?? null,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetchingOlder: query.isFetchingNextPage,
    retry: () => void query.refetch(),
    loadOlder,
  };
};

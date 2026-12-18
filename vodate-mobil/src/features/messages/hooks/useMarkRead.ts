import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useIsFocused } from "expo-router";
import { useEffect } from "react";

import { logger } from "@src/core/monitoring/logger";

import { markConversationRead } from "../api/messages.api";
import type { Thread } from "../types";
import { messagesKeys } from "./queryKeys";

/** Marks the thread as read while it's on screen, up to the newest message. */
export const useMarkRead = (
  thread: Thread | null | undefined,
  lastReceivedAt: string | null,
) => {
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();
  const conversationId =
    thread?.viewerState === "accepted" ? thread.conversationId : null;

  const { mutate } = useMutation({
    mutationFn: (params: { conversationId: string; readUntil: string }) =>
      markConversationRead(params.conversationId, params.readUntil),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: messagesKeys.conversations("chats"),
        }),
        queryClient.invalidateQueries({
          queryKey: messagesKeys.unreadCount(),
        }),
      ]),
    onError: (error) => logger.error("messages.markRead failed", error),
  });

  useEffect(() => {
    if (!isFocused || !conversationId || !lastReceivedAt) return;
    mutate({ conversationId, readUntil: lastReceivedAt });
  }, [isFocused, conversationId, lastReceivedAt, mutate]);
};

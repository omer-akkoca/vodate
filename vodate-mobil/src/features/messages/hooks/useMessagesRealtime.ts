import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { useSession } from "@src/features/auth";

import { subscribeToConversationChanges } from "../api/messagesChannel.api";
import { messagesKeys } from "./queryKeys";

/** Keeps message data live while signed in; used once, in the root layout. */
export const useMessagesRealtime = () => {
  const queryClient = useQueryClient();
  const { user } = useSession();
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    return subscribeToConversationChanges(userId, () => {
      void queryClient.invalidateQueries({ queryKey: messagesKeys.all });
    });
  }, [userId, queryClient]);
};

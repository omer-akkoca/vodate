import { useMutation, useQueryClient } from "@tanstack/react-query";

import { logger } from "@src/core/monitoring/logger";

import { sendMessage, type SendMessageParams } from "../api/messages.api";
import { isConnectionError } from "../lib/mapMessageError";
import { removeMessage, upsertMessage, type MessagePages } from "../lib/paging";
import { messagesKeys } from "./queryKeys";

const MAX_RETRIES = 2;

/** Sends a message; it appears in the thread right away and goes if it fails. */
export const useSendMessage = (userId: string) => {
  const queryClient = useQueryClient();
  const queryKey = messagesKeys.messages(userId);

  return useMutation({
    mutationFn: ({ id, body }: Pick<SendMessageParams, "id" | "body">) =>
      sendMessage({ id, body, recipientId: userId }),
    // Same message id, so a retry can't post the message twice.
    retry: (count, error) => count < MAX_RETRIES && isConnectionError(error),
    onMutate: async ({ id, body }) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<MessagePages>(queryKey, (data) =>
        upsertMessage(data, {
          id,
          body,
          isMine: true,
          createdAt: new Date().toISOString(),
        }),
      );
    },
    onSuccess: async (message) => {
      queryClient.setQueryData<MessagePages>(queryKey, (data) =>
        upsertMessage(data, message),
      );
      // Awaited: the first message turns the box into "request sent", and the
      // box must stay locked until then.
      await queryClient.invalidateQueries({ queryKey: messagesKeys.all });
    },
    onError: (error, { id }) => {
      logger.error("messages.send failed", error);
      queryClient.setQueryData<MessagePages>(queryKey, (data) =>
        removeMessage(data, id),
      );
      // The refusal may come from a state this device doesn't know yet.
      void queryClient.invalidateQueries({ queryKey: messagesKeys.all });
    },
  });
};

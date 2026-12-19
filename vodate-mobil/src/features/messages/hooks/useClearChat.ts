import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";

import { deleteMyMessages } from "../api/messages.api";
import { messagesKeys } from "./queryKeys";

/** Deletes the signed-in user's own messages in a conversation, after asking. */
export const useClearChat = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const clear = useMutation({
    mutationFn: deleteMyMessages,
    onError: (error) => {
      logger.error("messages.clearChat failed", error);
      Alert.alert(t("common.errors.generic"));
    },
    // Awaited, so the row keeps its spinner until the thread is refreshed.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: messagesKeys.all }),
  });

  return {
    isPending: clear.isPending,
    confirmClear: (conversationId: string) =>
      Alert.alert(
        t("messages.details.clearTitle"),
        t("messages.details.clearMessage"),
        [
          { text: t("common.actions.cancel"), style: "cancel" },
          {
            text: t("messages.details.clearConfirm"),
            style: "destructive",
            onPress: () => clear.mutate(conversationId),
          },
        ],
      ),
  };
};

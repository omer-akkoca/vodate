import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";

import { respondToRequest } from "../api/messages.api";
import { mapMessageError } from "../lib/mapMessageError";
import { messagesKeys } from "./queryKeys";

interface Answer {
  conversationId: string;
  accept: boolean;
}

/** Accepts or deletes a message request; deleting asks first. */
export const useRespondToRequest = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const respond = useMutation({
    mutationFn: ({ conversationId, accept }: Answer) =>
      respondToRequest(conversationId, accept),
    onError: (error) => {
      logger.error("messages.respond failed", error);
      Alert.alert(t(mapMessageError(error)));
    },
    // Awaited, so the buttons stay disabled until the new state is shown.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: messagesKeys.all }),
  });

  return {
    isPending: respond.isPending,
    accept: (conversationId: string) =>
      respond.mutate({ conversationId, accept: true }),
    decline: (conversationId: string, onDeclined?: () => void) =>
      Alert.alert(
        t("messages.request.declineTitle"),
        t("messages.request.declineMessage"),
        [
          { text: t("common.actions.cancel"), style: "cancel" },
          {
            text: t("messages.request.decline"),
            style: "destructive",
            onPress: () =>
              respond.mutate(
                { conversationId, accept: false },
                { onSuccess: onDeclined },
              ),
          },
        ],
      ),
  };
};

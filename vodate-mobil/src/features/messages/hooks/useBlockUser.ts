import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";

import { blockUser, unblockUser } from "../api/safety.api";

/** Blocks (after a confirmation) and unblocks users. */
export const useBlockUser = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: ({ userId, blocked }: { userId: string; blocked: boolean }) =>
      blocked ? blockUser(userId) : unblockUser(userId),
    // Everything: blocking also changes other features' lists (matches).
    onSuccess: () => queryClient.invalidateQueries(),
    onError: (error) => {
      logger.error("messages.block failed", error);
      Alert.alert(t("common.errors.generic"));
    },
  });

  const block = (userId: string) => save.mutate({ userId, blocked: true });

  return {
    /** The user being saved, to show progress on the right row. */
    pendingUserId: save.isPending ? save.variables.userId : null,
    block,
    confirmBlock: (userId: string, username: string) =>
      Alert.alert(
        t("messages.block.title", { username }),
        t("messages.block.message"),
        [
          { text: t("common.actions.cancel"), style: "cancel" },
          {
            text: t("messages.block.confirm"),
            style: "destructive",
            onPress: () => block(userId),
          },
        ],
      ),
    unblock: (userId: string) => save.mutate({ userId, blocked: false }),
  };
};

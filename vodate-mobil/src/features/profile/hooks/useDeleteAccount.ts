import { useMutation } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";
import { useSignOut } from "@src/features/auth";

import { deleteMyAccount } from "../api/profile.api";
import { profileKeys } from "./queryKeys";

/**
 * "Delete my account": asks for confirmation, soft-deletes the account on the
 * server, then signs this device out (cleanup happens on `SIGNED_OUT`).
 */
export const useDeleteAccount = () => {
  const { t } = useTranslation();
  const signOut = useSignOut();

  const remove = useMutation({
    mutationKey: profileKeys.deleteAccount(),
    mutationFn: deleteMyAccount,
    onSuccess: () => signOut.mutate(),
    onError: (error) => {
      logger.error("profile.deleteAccount failed", error);
      Alert.alert(t("profile.deleteAccount.failed"));
    },
  });

  const confirm = () => {
    Alert.alert(
      t("profile.deleteAccount.confirmTitle"),
      t("profile.deleteAccount.confirmMessage"),
      [
        { text: t("common.actions.cancel"), style: "cancel" },
        {
          text: t("profile.deleteAccount.confirm"),
          style: "destructive",
          onPress: () => remove.mutate(),
        },
      ],
    );
  };

  return {
    confirm,
    isPending: remove.isPending || signOut.isPending,
  };
};

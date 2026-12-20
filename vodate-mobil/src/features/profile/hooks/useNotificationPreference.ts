import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";
import { useSession } from "@src/features/auth";

import { updatePrivateProfile } from "../api/profile.api";
import type { NotificationPreference, PrivateProfile } from "../types";
import { profileKeys } from "./queryKeys";
import { usePrivateProfile } from "./usePrivateProfile";

/**
 * One notification switch. Like the matching switch, it shows the requested
 * value while saving and falls back by itself if the save fails.
 */
export const useNotificationPreference = (field: NotificationPreference) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { data } = usePrivateProfile();

  const save = useMutation({
    mutationKey: profileKeys.saveNotificationPreference(field),
    // Quick taps on one switch are saved in order, so the last one wins.
    scope: { id: `profile-${field}` },
    mutationFn: async (enabled: boolean) => {
      if (!user) throw new Error("not_authenticated");
      const values: Partial<Record<NotificationPreference, boolean>> = {};
      values[field] = enabled;
      await updatePrivateProfile(user.id, values);
    },
    onSuccess: async (_result, enabled) => {
      if (!user) return;
      const queryKey = profileKeys.private(user.id);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<PrivateProfile | null>(
        queryKey,
        (current) => current && { ...current, [field]: enabled },
      );
    },
    onError: (error) => {
      logger.error("profile.saveNotificationPreference failed", error, {
        field,
      });
      Alert.alert(t("profile.notificationSettings.saveFailed"));
    },
  });

  return {
    isEnabled: save.isPending ? save.variables : (data?.[field] ?? false),
    isReady: !!data,
    setEnabled: (enabled: boolean) => save.mutate(enabled),
  };
};

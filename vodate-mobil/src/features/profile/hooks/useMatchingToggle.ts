import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";
import { useSession } from "@src/features/auth";

import { updatePrivateProfile } from "../api/profile.api";
import type { PrivateProfile } from "../types";
import { profileKeys } from "./queryKeys";
import { usePrivateProfile } from "./usePrivateProfile";

/**
 * "Open to matches" switch. The switch shows the requested value while it is
 * being saved; the cached profile changes only after the server confirmed it,
 * so a failed save puts the switch back by itself.
 */
export const useMatchingToggle = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { user } = useSession();
  const { data } = usePrivateProfile();

  const save = useMutation({
    mutationKey: profileKeys.saveMatchingEnabled(),
    // Quick on/off taps are saved in order, so the last one wins.
    scope: { id: "profile-matching-enabled" },
    mutationFn: async (enabled: boolean) => {
      if (!user) throw new Error("not_authenticated");
      await updatePrivateProfile(user.id, { matching_enabled: enabled });
    },
    onSuccess: async (_result, enabled) => {
      if (!user) return;
      const queryKey = profileKeys.private(user.id);
      // A fetch started before the save would bring the old value back.
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<PrivateProfile | null>(
        queryKey,
        (current) => current && { ...current, matching_enabled: enabled },
      );
    },
    onError: (error) => {
      logger.error("profile.saveMatchingEnabled failed", error);
      Alert.alert(t("profile.matching.saveFailed"));
    },
  });

  return {
    isEnabled: save.isPending
      ? save.variables
      : (data?.matching_enabled ?? false),
    isReady: !!data,
    setEnabled: (enabled: boolean) => save.mutate(enabled),
  };
};

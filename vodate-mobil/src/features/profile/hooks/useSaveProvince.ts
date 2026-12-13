import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@src/features/auth";

import { updatePrivateProfile } from "../api/profile.api";
import { profileKeys } from "./queryKeys";

/** Saves the user's province to `profile_private` and refetches it. */
export const useSaveProvince = () => {
  const queryClient = useQueryClient();
  const { user } = useSession();

  return useMutation({
    mutationKey: profileKeys.saveProvince(),
    mutationFn: async (provinceId: number) => {
      if (!user) throw new Error("not_authenticated");
      await updatePrivateProfile(user.id, { province_id: provinceId });
    },
    onSuccess: () =>
      user
        ? queryClient.invalidateQueries({
            queryKey: profileKeys.private(user.id),
          })
        : undefined,
  });
};

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@src/features/auth";

import {
  updatePrivateProfile,
  updateProfile,
  uploadAvatar,
} from "../api/profile.api";
import {
  buildProfileChanges,
  type CurrentProfile,
  type EditProfileValues,
} from "../lib/buildProfileChanges";
import { profileKeys } from "./queryKeys";

/**
 * Saves the edit profile form: uploads a newly picked avatar, then updates
 * `profiles` and `profile_private` and refetches the profile queries.
 */
export const useUpdateProfile = (current: CurrentProfile) => {
  const queryClient = useQueryClient();
  const { user } = useSession();

  return useMutation({
    mutationKey: profileKeys.update(),
    mutationFn: async (values: EditProfileValues) => {
      if (!user) throw new Error("not_authenticated");

      const changes = buildProfileChanges(values, current);
      const avatarUrl = changes.avatarToUpload
        ? await uploadAvatar(user.id, changes.avatarToUpload)
        : undefined;

      await Promise.all([
        updateProfile(user.id, {
          ...changes.profile,
          ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
        }),
        updatePrivateProfile(user.id, changes.private),
      ]);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: profileKeys.all }),
  });
};

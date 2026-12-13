import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@src/features/auth";
import { profileKeys, uploadAvatar, useProfile } from "@src/features/profile";

import {
  useOnboardingDispatch,
  useOnboardingSelector,
} from "./useOnboardingStore";
import { completeOnboarding } from "../api/onboarding.api";
import {
  onboardingActions,
  selectOnboardingDraft,
} from "../store/onboarding.slice";
import type { LocationDraft } from "../types";
import { onboardingKeys } from "./queryKeys";

/**
 * Last step: uploads the avatar (if one was picked and it is still a local file), sends every
 * answer in one `complete_onboarding` call, then refetches the profile. The
 * root navigator sees `onboarding_completed_at` and switches to the tabs.
 * `location` is null when the user skips the step.
 */
export const useCompleteOnboarding = () => {
  const queryClient = useQueryClient();
  const dispatch = useOnboardingDispatch();
  const { user } = useSession();
  const draft = useOnboardingSelector(selectOnboardingDraft);
  const currentAvatarUrl = useProfile().data?.avatar_url?.trim();

  return useMutation({
    mutationKey: onboardingKeys.complete(),
    mutationFn: async (location: LocationDraft | null) => {
      const { gender, birthDate, profileInfo } = draft;
      if (!user || !gender || !birthDate || !profileInfo) {
        throw new Error("onboarding_incomplete");
      }

      // No photo, or still the one already in `profiles.avatar_url` → omit
      // `p_avatar_url`; the server keeps the existing avatar.
      const { avatarUri } = profileInfo;
      const avatarUrl =
        !avatarUri || avatarUri === currentAvatarUrl
          ? undefined
          : avatarUri.startsWith("https://")
            ? avatarUri
            : await uploadAvatar(user.id, avatarUri);

      await completeOnboarding({
        p_gender: gender,
        p_birth_date: birthDate,
        ...(avatarUrl ? { p_avatar_url: avatarUrl } : {}),
        p_display_name: profileInfo.displayName,
        p_username: profileInfo.username,
        p_province_id: location?.provinceId,
        p_district_id: location?.districtId,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      dispatch(onboardingActions.reset());
    },
  });
};

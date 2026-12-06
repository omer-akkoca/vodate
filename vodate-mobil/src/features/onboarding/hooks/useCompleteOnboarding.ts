import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useSession } from "@src/features/auth";
import { profileKeys } from "@src/features/profile";

import { completeOnboarding, uploadAvatar } from "../api/onboarding.api";
import {
  onboardingActions,
  selectOnboardingDraft,
} from "../store/onboarding.slice";
import type { LocationDraft } from "../types";
import { onboardingKeys } from "./queryKeys";
import {
  useOnboardingDispatch,
  useOnboardingSelector,
} from "./useOnboardingStore";

/**
 * Last step: uploads the avatar (if it is still a local file), sends every
 * answer in one `complete_onboarding` call, then refetches the profile. The
 * root navigator sees `onboarding_completed_at` and switches to the tabs.
 * `location` is null when the user skips the step.
 */
export const useCompleteOnboarding = () => {
  const queryClient = useQueryClient();
  const dispatch = useOnboardingDispatch();
  const { user } = useSession();
  const draft = useOnboardingSelector(selectOnboardingDraft);

  return useMutation({
    mutationKey: onboardingKeys.complete(),
    mutationFn: async (location: LocationDraft | null) => {
      const { gender, birthDate, profileInfo } = draft;
      if (!user || !gender || !birthDate || !profileInfo) {
        throw new Error("onboarding_incomplete");
      }

      const avatarUrl = profileInfo.avatarUri.startsWith("https://")
        ? profileInfo.avatarUri
        : await uploadAvatar(user.id, profileInfo.avatarUri);

      await completeOnboarding({
        p_gender: gender,
        p_birth_date: birthDate,
        p_avatar_url: avatarUrl,
        p_display_name: profileInfo.displayName,
        p_username: profileInfo.username,
        p_province_id: location?.provinceId,
        p_district_id: location?.districtId,
      });
    },
    onSuccess: async (_data, location) => {
      if (location) dispatch(onboardingActions.locationSaved(location));
      await queryClient.invalidateQueries({ queryKey: profileKeys.all });
      dispatch(onboardingActions.reset());
    },
  });
};

import { useSession } from "@src/features/auth";

import { needsOnboarding } from "../lib/needsOnboarding";
import { useProfile } from "./useProfile";

/**
 * Onboarding state of the signed-in user, used by the root navigator.
 * If the profile cannot be loaded the app is not blocked: `needsOnboarding`
 * stays false and the profile screen shows the error.
 */
export const useOnboardingStatus = () => {
  const { isAuthenticated } = useSession();
  const { data, isPending, isError } = useProfile();

  return {
    isLoading: isAuthenticated && isPending,
    needsOnboarding:
      isAuthenticated && !isPending && !isError && needsOnboarding(data ?? null),
  };
};

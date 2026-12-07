import { useSession } from "@src/features/auth";

import { needsOnboarding } from "../lib/needsOnboarding";
import { useProfile } from "./useProfile";

export const useOnboardingStatus = () => {
  const { isAuthenticated } = useSession();
  const { data, isPending, isError } = useProfile();

  return {
    isLoading: isAuthenticated && isPending,
    needsOnboarding:
      isAuthenticated &&
      !isPending &&
      !isError &&
      needsOnboarding(data ?? null),
  };
};

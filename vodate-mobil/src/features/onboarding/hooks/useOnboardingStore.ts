import { useDispatch, useSelector } from "react-redux";

import type { OnboardingRootState } from "../store/onboarding.slice";

/**
 * Typed Redux hooks scoped to the onboarding slice (features may not import
 * `@src/store`). Same pattern as `useAuthStore`.
 */
export const useOnboardingSelector =
  useSelector.withTypes<OnboardingRootState>();
export const useOnboardingDispatch = useDispatch;

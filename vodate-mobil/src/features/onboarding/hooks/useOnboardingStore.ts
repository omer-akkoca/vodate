import { useDispatch, useSelector } from "react-redux";

import type { OnboardingRootState } from "../store/onboarding.slice";

/**
 * Typed Redux hooks scoped to the onboarding slice. Features may not import
 * `@src/store`, so they cannot use `useAppSelector`; these are the
 * feature-level equivalent and only see the `onboarding` key.
 */
export const useOnboardingSelector =
  useSelector.withTypes<OnboardingRootState>();
export const useOnboardingDispatch = useDispatch;

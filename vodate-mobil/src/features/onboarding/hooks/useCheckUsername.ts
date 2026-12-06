import { useMutation } from "@tanstack/react-query";

import { checkUsername } from "../api/onboarding.api";
import { onboardingKeys } from "./queryKeys";

/** Checks a username on "Next"; a mutation so it runs only when asked. */
export const useCheckUsername = () =>
  useMutation({
    mutationKey: onboardingKeys.checkUsername(),
    mutationFn: checkUsername,
  });

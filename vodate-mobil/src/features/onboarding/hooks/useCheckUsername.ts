import { useMutation } from "@tanstack/react-query";

import { checkUsername } from "../api/onboarding.api";
import { onboardingKeys } from "./queryKeys";

export const useCheckUsername = () =>
  useMutation({
    mutationKey: onboardingKeys.checkUsername(),
    mutationFn: checkUsername,
  });

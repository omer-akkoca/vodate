import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useForm } from "react-hook-form";

import { logger } from "@src/core/monitoring/logger";

import {
  profileInfoSchema,
  type ProfileInfoFormInput,
  type ProfileInfoFormOutput,
} from "../schemas/profileInfo.schema";
import {
  onboardingActions,
  selectProfileInfo,
} from "../store/onboarding.slice";
import { useCheckUsername } from "./useCheckUsername";
import {
  useOnboardingDispatch,
  useOnboardingSelector,
} from "./useOnboardingStore";

/**
 * Step 3 form. On "Next": validates locally, asks `check_username`, then
 * saves the step to the slice and goes to the location step.
 */
export const useProfileInfoForm = () => {
  const dispatch = useOnboardingDispatch();
  const saved = useOnboardingSelector(selectProfileInfo);
  const checkUsername = useCheckUsername();

  const form = useForm<ProfileInfoFormInput, unknown, ProfileInfoFormOutput>({
    resolver: zodResolver(profileInfoSchema),
    defaultValues: saved ?? { avatarUri: "", displayName: "", username: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    let status;
    try {
      status = await checkUsername.mutateAsync(values.username);
    } catch (error) {
      logger.error("onboarding.checkUsername failed", error);
      return;
    }

    if (status !== "ok") {
      form.setError(
        "username",
        {
          message:
            status === "taken"
              ? "onboarding.profileInfo.errors.usernameTaken"
              : "onboarding.profileInfo.errors.usernameInvalid",
        },
        { shouldFocus: true },
      );
      return;
    }

    dispatch(onboardingActions.profileInfoSaved(values));
    router.push("/onboarding/location");
  });

  return {
    control: form.control,
    onNext: () => {
      checkUsername.reset();
      void submit();
    },
    isChecking: checkUsername.isPending,
    /** Network / server failure while checking (not a username problem). */
    hasCheckFailed: checkUsername.isError,
  };
};

import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useForm } from "react-hook-form";

import { useProfile } from "@src/features/profile";

import {
  profileInfoSchema,
  type ProfileInfoFormInput,
  type ProfileInfoFormOutput,
} from "../schemas/profileInfo.schema";
import {
  onboardingActions,
  selectProfileInfo,
} from "../store/onboarding.slice";
import {
  useOnboardingDispatch,
  useOnboardingSelector,
} from "./useOnboardingStore";
import { useCheckUsername } from "./useCheckUsername";

export const useProfileInfoForm = () => {
  const dispatch = useOnboardingDispatch();
  const saved = useOnboardingSelector(selectProfileInfo);
  const checkUsername = useCheckUsername();

  const profile = useProfile().data;
  const initialAvatarUri = profile?.avatar_url?.trim() ?? "";
  const initialDisplayName = profile?.display_name?.trim() ?? "";

  const { control, handleSubmit, setError } = useForm<
    ProfileInfoFormInput,
    unknown,
    ProfileInfoFormOutput
  >({
    resolver: zodResolver(profileInfoSchema),
    defaultValues: saved ?? {
      avatarUri: initialAvatarUri,
      displayName: initialDisplayName,
      username: "",
    },
  });

  const submit = handleSubmit(async (values) => {
    let status;
    try {
      status = await checkUsername.mutateAsync(values.username);
    } catch {
      return;
    }

    if (status !== "ok") {
      setError(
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
    router.push("/onboarding/starter-votes");
  });

  return {
    control: control,
    onNext: () => {
      checkUsername.reset();
      void submit();
    },
    isChecking: checkUsername.isPending,
  };
};

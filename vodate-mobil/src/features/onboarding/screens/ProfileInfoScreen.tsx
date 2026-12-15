import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { DISPLAY_NAME_MAX } from "@src/features/profile";
import { Avatar, TextField } from "@src/shared/ui";

import { OnboardingStep } from "../components/OnboardingStep";
import { useProfileInfoForm } from "../hooks/useProfileInfoForm";
import { isProfileInfoValidationKey } from "../schemas/profileInfo.schema";

export const ProfileInfoScreen = () => {
  const { t } = useTranslation();
  const { control, onNext, isChecking } = useProfileInfoForm();

  const translateError = (message: string) =>
    isProfileInfoValidationKey(message) ? t(message) : undefined;

  return (
    <OnboardingStep
      title={t("onboarding.profileInfo.title")}
      onNext={onNext}
      nextLoading={isChecking}
    >
      <View className="w-full gap-6">
        <Avatar
          control={control}
          name="avatarUri"
          addLabel={t("common.avatar.add")}
          changeLabel={t("common.avatar.change")}
          disabled={isChecking}
        />

        <View className="gap-4">
          <TextField
            control={control}
            name="displayName"
            icon={{ ios: "person", android: "person" }}
            label={t("onboarding.profileInfo.displayNameLabel")}
            placeholder={t("onboarding.profileInfo.displayNamePlaceholder")}
            formatError={translateError}
            autoComplete="name"
            textContentType="name"
            maxLength={DISPLAY_NAME_MAX}
            returnKeyType="next"
            editable={!isChecking}
          />
          <TextField
            control={control}
            name="username"
            icon={{ ios: "at", android: "alternate_email" }}
            label={t("onboarding.profileInfo.usernameLabel")}
            placeholder={t("onboarding.profileInfo.usernamePlaceholder")}
            formatError={translateError}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username-new"
            textContentType="username"
            maxLength={20}
            returnKeyType="done"
            onSubmitEditing={onNext}
            editable={!isChecking}
          />
        </View>
      </View>
    </OnboardingStep>
  );
};

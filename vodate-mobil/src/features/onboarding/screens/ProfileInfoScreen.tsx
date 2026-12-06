import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text, TextField } from "@src/shared/ui";

import { AvatarPicker } from "../components/AvatarPicker";
import { OnboardingStep } from "../components/OnboardingStep";
import { usePickAvatar } from "../hooks/usePickAvatar";
import { useProfileInfoForm } from "../hooks/useProfileInfoForm";
import {
  DISPLAY_NAME_MAX,
  isProfileInfoValidationKey,
} from "../schemas/profileInfo.schema";

export const ProfileInfoScreen = () => {
  const { t } = useTranslation();
  const { control, onNext, isChecking, hasCheckFailed } = useProfileInfoForm();
  const pickAvatar = usePickAvatar();

  const translateError = (message: string) =>
    isProfileInfoValidationKey(message) ? t(message) : undefined;

  return (
    <OnboardingStep
      title={t("onboarding.profileInfo.title")}
      onNext={onNext}
      nextLoading={isChecking}
    >
      <View className="w-full gap-6">
        <Controller
          control={control}
          name="avatarUri"
          render={({ field, fieldState }) => (
            <AvatarPicker
              uri={field.value}
              label={t(
                field.value
                  ? "onboarding.profileInfo.avatarChange"
                  : "onboarding.profileInfo.avatarAdd",
              )}
              error={
                fieldState.error?.message
                  ? translateError(fieldState.error.message)
                  : undefined
              }
              disabled={isChecking}
              onPress={async () => {
                const uri = await pickAvatar();
                if (uri) field.onChange(uri);
              }}
            />
          )}
        />

        <TextField
          control={control}
          name="displayName"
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
          label={t("onboarding.profileInfo.usernameLabel")}
          placeholder={t("onboarding.profileInfo.usernamePlaceholder")}
          formatError={translateError}
          prefix={<Text tone="secondary">@</Text>}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username-new"
          textContentType="username"
          maxLength={20}
          returnKeyType="done"
          onSubmitEditing={onNext}
          editable={!isChecking}
        />

        {hasCheckFailed ? (
          <Text accessibilityRole="alert" variant="caption" tone="danger">
            {t("onboarding.profileInfo.errors.checkFailed")}
          </Text>
        ) : null}
      </View>
    </OnboardingStep>
  );
};

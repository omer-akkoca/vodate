import { SymbolView } from "expo-symbols";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { DISPLAY_NAME_MAX } from "@src/features/profile";
import { Avatar, TextField } from "@src/shared/ui";

import { OnboardingStep } from "../components/OnboardingStep";
import { useProfileInfoForm } from "../hooks/useProfileInfoForm";
import { isProfileInfoValidationKey } from "../schemas/profileInfo.schema";

export const ProfileInfoScreen = () => {
  const { t } = useTranslation();
  const { control, onNext, isChecking } = useProfileInfoForm();
  const { colors } = useColorScheme();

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
          prefix={
            <SymbolView
              name={{ ios: "at", android: "alternate_email" }}
              size={18}
              tintColor={colors["foreground-secondary"]}
            />
          }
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
    </OnboardingStep>
  );
};

import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@src/shared/ui";

import { AuthSwitchPrompt } from "../components/AuthSwitchPrompt";
import { EmailPasswordForm } from "../components/EmailPasswordForm";
import { OrDivider } from "../components/OrDivider";
import { SocialSignInButtons } from "../components/SocialSignInButtons";

export const LoginScreen = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-8"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-10 gap-2">
            <Text variant="title" className="text-center">
              {t("auth.login.title")}
            </Text>
            <Text tone="secondary" className="text-center">
              {t("auth.login.subtitle")}
            </Text>
          </View>

          <EmailPasswordForm />

          <OrDivider label={t("auth.login.divider")} className="my-6" />

          <SocialSignInButtons />

          <AuthSwitchPrompt
            prompt={t("auth.login.noAccount")}
            actionLabel={t("auth.login.toSignUp")}
            onPress={() => router.push("/auth/sign-up")}
            className="mt-8"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

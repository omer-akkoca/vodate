import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@src/shared/ui";

import { AuthSwitchPrompt } from "../components/AuthSwitchPrompt";
import { OrDivider } from "../components/OrDivider";
import { SignUpForm } from "../components/SignUpForm";
import { SocialSignInButtons } from "../components/SocialSignInButtons";

const goToLogin = () => {
  // Usually opened from login, so going back keeps the stack flat.
  if (router.canGoBack()) router.back();
  else router.replace("/auth/login");
};

export const SignUpScreen = () => {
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
              {t("auth.signUp.title")}
            </Text>
            <Text tone="secondary" className="text-center">
              {t("auth.signUp.subtitle")}
            </Text>
          </View>

          <SignUpForm />

          <OrDivider label={t("auth.login.divider")} className="my-6" />

          <SocialSignInButtons />

          <AuthSwitchPrompt
            prompt={t("auth.signUp.haveAccount")}
            actionLabel={t("auth.signUp.toLogin")}
            onPress={goToLogin}
            className="mt-8"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

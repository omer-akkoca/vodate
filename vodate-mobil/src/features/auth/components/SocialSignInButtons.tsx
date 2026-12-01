import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@src/shared/ui";

import { useSocialSignIn } from "../hooks/useSocialSignIn";
import { AppleSignInButton } from "./AppleSignInButton";
import { AuthButton } from "./AuthButton";

export const SocialSignInButtons = () => {
  const { t } = useTranslation();
  const {
    signInWithX,
    signInWithApple,
    signInWithGoogle,
    pendingProvider,
    isBusy,
    isAppleAvailable,
    errorKey,
  } = useSocialSignIn();

  return (
    <View className="gap-3">
      <AuthButton
        variant="x"
        label={t("auth.signIn.twitter")}
        onPress={signInWithX}
        loading={pendingProvider === "x"}
        disabled={isBusy}
      />
      {isAppleAvailable ? (
        <AppleSignInButton
          onPress={signInWithApple}
          loading={pendingProvider === "apple"}
          disabled={isBusy}
        />
      ) : null}
      <AuthButton
        variant="google"
        label={t("auth.signIn.google")}
        onPress={signInWithGoogle}
        loading={pendingProvider === "google"}
        disabled={isBusy}
      />
      {errorKey ? (
        <Text
          accessibilityRole="alert"
          variant="caption"
          tone="danger"
          align="center"
        >
          {t(errorKey)}
        </Text>
      ) : null}
    </View>
  );
};

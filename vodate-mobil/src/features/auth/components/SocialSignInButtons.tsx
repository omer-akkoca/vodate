import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@src/shared/ui";

import { AppleIcon, GoogleIcon, XIcon } from "@assets/vector/socialIcons";
import { useSocialSignIn } from "../hooks/useSocialSignIn";
import { SocialSignInButton } from "./SocialSignInButton";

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
      <View className="flex-row items-center justify-center gap-4">
        {isAppleAvailable ? (
          <SocialSignInButton
            provider={AppleIcon}
            label={t("auth.signIn.apple")}
            onPress={signInWithApple}
            loading={pendingProvider === "apple"}
            disabled={isBusy}
          />
        ) : null}
        <SocialSignInButton
          provider={GoogleIcon}
          label={t("auth.signIn.google")}
          onPress={signInWithGoogle}
          loading={pendingProvider === "google"}
          disabled={isBusy}
        />
        <SocialSignInButton
          provider={XIcon}
          label={t("auth.signIn.twitter")}
          onPress={signInWithX}
          loading={pendingProvider === "x"}
          disabled={isBusy}
        />
      </View>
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

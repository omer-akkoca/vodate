import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@src/shared/ui";

import { AppleIcon, GoogleIcon, XIcon } from "@assets/vector/socialIcons";
import { useSocialSignIn } from "../hooks/useSocialSignIn";
import { SocialPillButton } from "./SocialPillButton";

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
      {isAppleAvailable ? (
        <SocialPillButton
          provider={AppleIcon}
          label={t("auth.signIn.apple")}
          onPress={signInWithApple}
          loading={pendingProvider === "apple"}
          disabled={isBusy}
        />
      ) : null}
      <SocialPillButton
        provider={GoogleIcon}
        label={t("auth.signIn.google")}
        onPress={signInWithGoogle}
        loading={pendingProvider === "google"}
        disabled={isBusy}
      />
      <SocialPillButton
        provider={XIcon}
        label={t("auth.signIn.twitter")}
        onPress={signInWithX}
        loading={pendingProvider === "x"}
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

import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text, TextField } from "@src/shared/ui";

import { useLoginForm } from "../hooks/useLoginForm";
import { isSignInValidationKey } from "../schemas/auth.schema";
import { AuthButton } from "./AuthButton";

export const EmailPasswordForm = () => {
  const { t } = useTranslation();
  const { control, onSubmit, isSubmitting, errorKey } = useLoginForm();

  const translateFieldError = (message: string) =>
    isSignInValidationKey(message) ? t(message) : undefined;

  return (
    <View className="gap-4">
      <TextField
        control={control}
        name="email"
        label={t("auth.login.emailLabel")}
        placeholder={t("auth.login.emailPlaceholder")}
        formatError={translateFieldError}
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
        editable={!isSubmitting}
      />
      <TextField
        control={control}
        name="password"
        label={t("auth.login.passwordLabel")}
        placeholder={t("auth.login.passwordPlaceholder")}
        formatError={translateFieldError}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        editable={!isSubmitting}
      />
      {errorKey ? (
        <Text accessibilityRole="alert" variant="caption" tone="danger">
          {t(errorKey)}
        </Text>
      ) : null}
      <AuthButton
        label={t("auth.login.submit")}
        onPress={onSubmit}
        loading={isSubmitting}
        className="mt-2"
      />
    </View>
  );
};

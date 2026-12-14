import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppCard, Button, Text, TextField } from "@src/shared/ui";

import { useSignUpForm } from "../hooks/useSignUpForm";
import { isAuthValidationKey } from "../schemas/auth.schema";
import { PasswordField } from "./PasswordField";

export const SignUpForm = () => {
  const { t } = useTranslation();
  const { control, onSubmit, isSubmitting, errorKey, needsEmailConfirmation } =
    useSignUpForm();

  const translateFieldError = (message: string) =>
    isAuthValidationKey(message) ? t(message) : undefined;

  if (needsEmailConfirmation) {
    return (
      <View
        accessibilityRole="alert"
        className="gap-2 rounded-2xl bg-surface p-5"
      >
        <Text variant="heading">{t("auth.signUp.confirmTitle")}</Text>
        <Text tone="secondary">{t("auth.signUp.confirmBody")}</Text>
      </View>
    );
  }

  return (
    <View className="gap-4">
      <AppCard className="py-0">
        <TextField
          control={control}
          name="email"
          showDivider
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
        <PasswordField
          control={control}
          name="password"
          showDivider
          label={t("auth.login.passwordLabel")}
          placeholder={t("auth.signUp.passwordPlaceholder")}
          formatError={translateFieldError}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          editable={!isSubmitting}
        />
        <PasswordField
          control={control}
          name="passwordConfirm"
          label={t("auth.signUp.passwordConfirmLabel")}
          placeholder={t("auth.signUp.passwordConfirmPlaceholder")}
          formatError={translateFieldError}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={onSubmit}
          editable={!isSubmitting}
        />
        <View className="gap-2 pt-2 pb-4">
          {errorKey ? (
            <Text accessibilityRole="alert" variant="caption" tone="danger">
              {t(errorKey)}
            </Text>
          ) : null}
          <Button
            label={t("auth.signUp.submit")}
            onPress={onSubmit}
            loading={isSubmitting}
            variant="fill"
          />
        </View>
      </AppCard>
    </View>
  );
};

import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppCard, Button, Text, TextField } from "@src/shared/ui";

import { useLoginForm } from "../hooks/useLoginForm";
import { isAuthValidationKey } from "../schemas/auth.schema";
import { PasswordField } from "./PasswordField";

export const EmailPasswordForm = () => {
  const { t } = useTranslation();
  const { control, onSubmit, isSubmitting, errorKey } = useLoginForm();

  const translateFieldError = (message: string) =>
    isAuthValidationKey(message) ? t(message) : undefined;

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
          label={t("auth.login.passwordLabel")}
          placeholder={t("auth.login.passwordPlaceholder")}
          formatError={translateFieldError}
          autoComplete="current-password"
          textContentType="password"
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
            label={t("auth.login.submit")}
            onPress={onSubmit}
            loading={isSubmitting}
            variant="fill"
          />
        </View>
      </AppCard>
    </View>
  );
};

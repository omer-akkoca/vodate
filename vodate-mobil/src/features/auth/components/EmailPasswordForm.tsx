import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, Text, TextField } from "@src/shared/ui";

import { useLoginForm } from "../hooks/useLoginForm";
import { isSignInValidationKey } from "../schemas/auth.schema";

export const EmailPasswordForm = () => {
  const { t } = useTranslation();
  const { control, onSubmit, isSubmitting, errorKey } = useLoginForm();
  const { colors } = useColorScheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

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
        secureTextEntry={!isPasswordVisible}
        suffix={
          <SymbolView
            name={
              isPasswordVisible
                ? { ios: "eye.slash", android: "visibility_off" }
                : { ios: "eye", android: "visibility" }
            }
            size={20}
            tintColor={colors["foreground-secondary"]}
          />
        }
        onSuffixPress={() => setIsPasswordVisible((visible) => !visible)}
        suffixAccessibilityLabel={t(
          isPasswordVisible
            ? "auth.login.hidePassword"
            : "auth.login.showPassword",
        )}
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
      <Button
        label={t("auth.login.submit")}
        onPress={onSubmit}
        loading={isSubmitting}
        className="mt-2"
        variant="fill"
      />
    </View>
  );
};

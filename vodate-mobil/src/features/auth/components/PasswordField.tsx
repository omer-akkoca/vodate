import { SymbolView } from "expo-symbols";
import { useState } from "react";
import type { FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useColorScheme } from "@src/core/theme";
import { TextField, type TextFieldProps } from "@src/shared/ui";

type PasswordFieldProps<T extends FieldValues> = Omit<
  TextFieldProps<T>,
  "secureTextEntry" | "suffix" | "onSuffixPress" | "suffixAccessibilityLabel"
>;

/** `TextField` with a show/hide toggle for password input. */
export const PasswordField = <T extends FieldValues>(
  props: PasswordFieldProps<T>,
) => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      autoCapitalize="none"
      {...props}
      secureTextEntry={!isVisible}
      suffix={
        <SymbolView
          name={
            isVisible
              ? { ios: "eye.slash", android: "visibility_off" }
              : { ios: "eye", android: "visibility" }
          }
          size={20}
          tintColor={colors["foreground-secondary"]}
        />
      }
      onSuffixPress={() => setIsVisible((visible) => !visible)}
      suffixAccessibilityLabel={t(
        isVisible ? "auth.login.hidePassword" : "auth.login.showPassword",
      )}
    />
  );
};

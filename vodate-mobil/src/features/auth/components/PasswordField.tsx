import { useState } from "react";
import type { FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { TextField, type TextFieldProps } from "@src/shared/ui";

type PasswordFieldProps<T extends FieldValues> = Omit<
  TextFieldProps<T>,
  "secureTextEntry" | "suffix"
>;

/** `TextField` with a show/hide toggle for password input. */
export const PasswordField = <T extends FieldValues>(
  props: PasswordFieldProps<T>,
) => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      autoCapitalize="none"
      {...props}
      secureTextEntry={!isVisible}
      suffix={{
        icon: isVisible
          ? { ios: "eye.slash", android: "visibility_off" }
          : { ios: "eye", android: "visibility" },
        onPress: () => setIsVisible((visible) => !visible),
        accessibilityLabel: t(
          isVisible ? "auth.login.hidePassword" : "auth.login.showPassword",
        ),
      }}
    />
  );
};

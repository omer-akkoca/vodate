import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@src/shared/ui";

import { useSignOut } from "../hooks/useSignOut";
import { AuthButton } from "./AuthButton";

interface SignOutButtonProps {
  className?: string;
}

/** Signs the user out; the auth guards then show the login screen. */
export const SignOutButton = ({ className }: SignOutButtonProps) => {
  const { t } = useTranslation();
  const { mutate, isPending, isError } = useSignOut();

  return (
    <View className={className}>
      <AuthButton
        variant="destructive"
        label={t("auth.signOut.label")}
        loading={isPending}
        onPress={() => mutate()}
      />
      {isError ? (
        <Text variant="caption" tone="danger" align="center" className="mt-2">
          {t("common.errors.generic")}
        </Text>
      ) : null}
    </View>
  );
};

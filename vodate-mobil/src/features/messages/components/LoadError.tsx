import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Button, Text } from "@src/shared/ui";

interface LoadErrorProps {
  onRetry: () => void;
}

export const LoadError = ({ onRetry }: LoadErrorProps) => {
  const { t } = useTranslation();

  return (
    <View className="items-center gap-3 px-6 py-6">
      <Text tone="secondary" align="center">
        {t("common.errors.generic")}
      </Text>
      <Button
        label={t("common.actions.retry")}
        variant="outlined"
        fullWidth={false}
        className="self-center"
        onPress={onRetry}
      />
    </View>
  );
};

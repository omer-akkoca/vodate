import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@src/shared/ui";

export const MonthlyTopScreen = () => {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center bg-background px-6">
      <Text variant="title" align="center">
        {t("home.pages.monthlyTop")}
      </Text>
    </View>
  );
};

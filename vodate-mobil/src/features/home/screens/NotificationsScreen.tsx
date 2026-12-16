import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Text } from "@src/shared/ui";

export const NotificationsScreen = () => {
  const { t } = useTranslation();

  return (
    <View className="flex-1 bg-background px-6">
      <Text variant="title" className="mb-6">
        {t("home.pages.notifications")}
      </Text>
      <Text tone="secondary" align="center" className="mt-10">
        {t("home.notifications.empty")}
      </Text>
    </View>
  );
};

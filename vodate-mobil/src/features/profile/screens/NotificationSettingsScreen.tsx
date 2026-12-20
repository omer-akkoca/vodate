import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { EmptyState } from "@src/shared/ui";

/**
 * Per-type notification switches. The notification types are not decided
 * yet, so the screen only shows an empty state for now.
 */
export const NotificationSettingsScreen = () => {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Stack.Screen
        options={{ title: t("profile.notificationSettings.title") }}
      />
      <EmptyState
        icon={{ ios: "bell", android: "notifications" }}
        title={t("profile.notificationSettings.emptyTitle")}
        description={t("profile.notificationSettings.emptyDescription")}
        testID="notification-settings-empty"
      />
    </View>
  );
};

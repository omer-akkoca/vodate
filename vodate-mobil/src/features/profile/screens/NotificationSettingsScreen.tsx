import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";

import { Text } from "@src/shared/ui";

import { MenuSections } from "../components/MenuSections";
import { useNotificationSettingsMenu } from "../hooks/useNotificationSettingsMenu";

/** Which notifications the user gets; saved on the server. */
export const NotificationSettingsScreen = () => {
  const { t } = useTranslation();
  const sections = useNotificationSettingsMenu();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-8 px-6 pb-8 pt-4"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen
        options={{ title: t("profile.notificationSettings.title") }}
      />
      <MenuSections sections={sections} />
      <Text variant="caption" tone="secondary" className="px-2">
        {t("profile.notificationSettings.footnote")}
      </Text>
    </ScrollView>
  );
};

import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { ScrollView } from "react-native";

import { MenuSections } from "../components/MenuSections";
import { useSettingsMenu } from "../hooks/useSettingsMenu";

export const SettingsScreen = () => {
  const { t } = useTranslation();
  const sections = useSettingsMenu();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-8 px-6 pb-8 pt-4"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Stack.Screen options={{ title: t("profile.settings.title") }} />
      <MenuSections sections={sections} />
    </ScrollView>
  );
};

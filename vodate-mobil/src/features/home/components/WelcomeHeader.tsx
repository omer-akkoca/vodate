import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton, Text } from "@src/shared/ui";

interface WelcomeHeaderProps {
  title: string;
}

export const WelcomeHeader: React.FC<WelcomeHeaderProps> = ({ title }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="z-10 gap-4 rounded-b-3xl bg-app-card px-6 py-6"
      style={[styles.card, { paddingTop: insets.top + 12 }]}
    >
      <View className="flex-row items-center justify-between">
        <Text variant="heading" tone="default">
          {t("home.header.brand")}
        </Text>
        <IconButton
          icon={{ ios: "bell", android: "notifications" }}
          onPress={() => router.push("/notifications")}
          accessibilityLabel={t("home.header.notifications")}
          testID="home-notifications-button"
        />
      </View>
      <Text variant="title" numberOfLines={1}>
        {title}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { borderCurve: "continuous" },
});

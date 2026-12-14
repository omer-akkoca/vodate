import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { AppCard, Avatar, Text } from "@src/shared/ui";

import { ProfileMenuItem } from "../components/ProfileMenuItem";
import { useProfileDetails } from "../hooks/useProfileDetails";
import { useProfileMenu } from "../hooks/useProfileMenu";

export const ProfileScreen = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();
  const { details, isPending, isError, refetch } = useProfileDetails();
  const { items: menuItems, signOut } = useProfileMenu();

  if (isPending) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background px-6">
        <Text tone="secondary" align="center">
          {t("common.errors.generic")}
        </Text>
        <Pressable accessibilityRole="button" onPress={() => void refetch()}>
          <Text variant="button" tone="primary">
            {t("common.actions.retry")}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="flex-grow gap-8 px-6 pb-8"
      contentContainerStyle={{ paddingTop: insets.top + 32 }}
    >
      <View className="items-center gap-4">
        <Avatar
          uri={details.avatarUrl}
          accessibilityLabel={t("profile.avatarLabel")}
        />
        <View>
          {details.displayName ? (
            <Text variant="heading" align="center">
              {details.displayName}
            </Text>
          ) : null}
          {details.username ? (
            <Text variant="body" tone="secondary" align="center">
              @{details.username}
            </Text>
          ) : null}
        </View>
      </View>

      <AppCard className="py-0">
        {menuItems.map(({ key, ...item }, index) => (
          <ProfileMenuItem
            key={key}
            {...item}
            showDivider={index < menuItems.length - 1}
          />
        ))}
      </AppCard>

      <AppCard className="py-0">
        <ProfileMenuItem {...signOut} />
      </AppCard>
    </ScrollView>
  );
};

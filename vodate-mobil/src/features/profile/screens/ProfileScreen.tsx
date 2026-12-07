import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { ProfileAvatar } from "../components/ProfileAvatar";
import { ProfileMenuItem } from "../components/ProfileMenuItem";
import { useProfileDetails } from "../hooks/useProfileDetails";
import { useProfileMenu } from "../hooks/useProfileMenu";

const AVATAR_SIZE = 96;

export const ProfileScreen = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();
  const { details, isPending, isError, refetch } = useProfileDetails();
  const menuItems = useProfileMenu();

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
      <View className="items-center gap-1">
        <ProfileAvatar
          uri={details.avatarUrl}
          size={AVATAR_SIZE}
          accessibilityLabel={t("profile.avatarLabel")}
        />
        {details.displayName ? (
          <Text variant="heading" align="center" className="mt-3">
            {details.displayName}
          </Text>
        ) : null}
        {details.username ? (
          <Text tone="secondary" align="center">
            @{details.username}
          </Text>
        ) : null}
      </View>

      <View>
        {menuItems.map(({ key, ...item }, index) => (
          <ProfileMenuItem
            key={key}
            {...item}
            showDivider={index < menuItems.length - 1}
          />
        ))}
      </View>
    </ScrollView>
  );
};

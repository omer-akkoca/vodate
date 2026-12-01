import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { SignOutButton } from "@src/features/auth";
import { Text } from "@src/shared/ui";

import { useProfileDetails } from "../hooks/useProfileDetails";

const AVATAR_SIZE = 96;

export const ProfileScreen = () => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();
  const { details, isPending, isError, refetch } = useProfileDetails();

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
        <Text tone="muted" align="center">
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
      contentContainerClassName="flex-grow items-center gap-8 px-6 pb-8"
      contentContainerStyle={{ paddingTop: insets.top + 32 }}
    >
      {details.avatarUrl ? (
        <Image
          source={{ uri: details.avatarUrl }}
          style={{
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            borderRadius: AVATAR_SIZE / 2,
          }}
          contentFit="cover"
          transition={150}
        />
      ) : null}

      <View className="w-full gap-4">
        {details.items.map((item) => (
          <View
            key={item.field}
            className="gap-1 rounded-xl border border-border bg-surface px-4 py-3"
          >
            <Text variant="caption" tone="muted">
              {t(`profile.fields.${item.field}`)}
            </Text>
            <Text>{item.value}</Text>
          </View>
        ))}
      </View>

      <SignOutButton className="mt-auto w-full" />
    </ScrollView>
  );
};

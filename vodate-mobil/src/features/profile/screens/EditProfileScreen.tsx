import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { EditProfileForm } from "../components/EditProfileForm";
import { usePrivateProfile } from "../hooks/usePrivateProfile";
import { useProfile } from "../hooks/useProfile";

export const EditProfileScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const profile = useProfile();
  const privateProfile = usePrivateProfile();

  const header = <Stack.Screen options={{ title: t("profile.edit.title") }} />;

  if (profile.isPending || privateProfile.isPending) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {header}
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (profile.isError || privateProfile.isError || !profile.data) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background px-6">
        {header}
        <Text tone="secondary" align="center">
          {t("common.errors.generic")}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void profile.refetch();
            void privateProfile.refetch();
          }}
        >
          <Text variant="button" tone="primary">
            {t("common.actions.retry")}
          </Text>
        </Pressable>
      </View>
    );
  }

  const { data } = profile;
  const privateData = privateProfile.data;

  return (
    <>
      {header}
      <EditProfileForm
        initial={{
          avatarUrl: data.avatar_url?.trim() || null,
          displayName: data.display_name?.trim() ?? "",
          username: data.username ?? "",
          phone: privateData?.phone ?? "",
          provinceId: privateData?.province_id ?? null,
          districtId: privateData?.district_id ?? null,
        }}
      />
    </>
  );
};

import { NativeTabs } from "expo-router/native-tabs";
import { useTranslation } from "react-i18next";

import { useColorScheme } from "@src/core/theme";
import { useProfileAvatarUrl } from "@src/features/profile";

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const avatarUrl = useProfileAvatarUrl();

  return (
    <NativeTabs
      tintColor={colors.primary}
      backgroundColor={colors.background}
      iconColor={{ default: colors.muted, selected: colors.primary }}
      labelStyle={{
        default: { color: colors.muted },
        selected: { color: colors.primary },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
        <NativeTabs.Trigger.Label>{t("common.tabs.home")}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        {avatarUrl ? (
          <NativeTabs.Trigger.Icon
            src={{ uri: avatarUrl }}
            renderingMode="original"
          />
        ) : (
          <NativeTabs.Trigger.Icon
            sf={{
              default: "person.crop.circle",
              selected: "person.crop.circle.fill",
            }}
            md="account_circle"
          />
        )}
        <NativeTabs.Trigger.Label>
          {t("common.tabs.profile")}
        </NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

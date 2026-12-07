import { NativeTabs } from "expo-router/native-tabs";
import { useTranslation } from "react-i18next";

import { useColorScheme } from "@src/core/theme";
import { useAvatarTabIcon } from "@src/features/profile";

// Native tab bars render images at their intrinsic size; the avatar is
// rendered as a circle of this size (pt) so it fits like a regular icon.
const TAB_ICON_SIZE = 28;

export default function TabsLayout() {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const avatarIcon = useAvatarTabIcon(TAB_ICON_SIZE);

  return (
    <NativeTabs
      tintColor={colors.primary}
      backgroundColor={colors.background}
      iconColor={{
        default: colors["foreground-secondary"],
        selected: colors.primary,
      }}
      labelStyle={{
        default: { color: colors["foreground-secondary"] },
        selected: { color: colors.primary },
      }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
        <NativeTabs.Trigger.Label>
          {t("common.tabs.home")}
        </NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Icon
          sf={{ default: "safari", selected: "safari.fill" }}
          md="explore"
        />
        <NativeTabs.Trigger.Label>
          {t("common.tabs.explore")}
        </NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        {avatarIcon ? (
          <NativeTabs.Trigger.Icon src={avatarIcon} renderingMode="original" />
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

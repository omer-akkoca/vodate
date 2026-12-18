import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";

import { logger } from "@src/core/monitoring/logger";
import { useSignOut } from "@src/features/auth";
import { HELP_CENTER_URL, PRIVACY_POLICY_URL } from "@src/shared/constants";

import type { ProfileMenuItemProps } from "../components/ProfileMenuItem";
import { useMatchingToggle } from "./useMatchingToggle";
import { useDarkModeToggle } from "./useThemePreference";

// `showDivider` is decided by the screen from the item's position.
type MenuItem = ProfileMenuItemProps & { key: string };

interface ProfileMenu {
  items: MenuItem[];
  /** Shown on its own, in a separate card; not part of a list, so no `key`. */
  signOut: ProfileMenuItemProps;
}

const openLink = (url: string) => {
  WebBrowser.openBrowserAsync(url).catch((error: unknown) => {
    logger.error("profile.openLink failed", error);
  });
};

export const useProfileMenu = (): ProfileMenu => {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const { isDark, setDark } = useDarkModeToggle();
  const matching = useMatchingToggle();

  const confirmSignOut = () => {
    Alert.alert(
      t("auth.signOut.confirmTitle"),
      t("auth.signOut.confirmMessage"),
      [
        { text: t("common.actions.cancel"), style: "cancel" },
        {
          text: t("auth.signOut.label"),
          style: "destructive",
          onPress: () => signOut.mutate(),
        },
      ],
    );
  };

  const items: MenuItem[] = [
    {
      key: "edit-profile",
      icon: { ios: "pencil", android: "edit" },
      label: t("profile.menu.editProfile"),
      onPress: () => router.push("/profile/edit"),
      testID: "profile-edit",
    },
    {
      key: "dark-mode",
      icon: { ios: "moon", android: "dark_mode" },
      label: t("profile.menu.darkMode"),
      toggle: { value: isDark, onValueChange: setDark },
      testID: "profile-dark-mode",
    },
    {
      key: "matching",
      icon: { ios: "person.2", android: "group" },
      label: t("profile.menu.matching"),
      toggle: {
        value: matching.isEnabled,
        onValueChange: matching.setEnabled,
        disabled: !matching.isReady,
      },
      testID: "profile-matching",
    },
    {
      key: "blocked-users",
      icon: { ios: "hand.raised", android: "block" },
      label: t("profile.menu.blockedUsers"),
      onPress: () => router.push("/blocked-users"),
      testID: "profile-blocked-users",
    },
    {
      key: "privacy-policy",
      icon: { ios: "lock.shield", android: "privacy_tip" },
      label: t("profile.menu.privacyPolicy"),
      onPress: () => openLink(PRIVACY_POLICY_URL),
      testID: "profile-privacy-policy",
    },
    {
      key: "help-center",
      icon: { ios: "questionmark.circle", android: "help" },
      label: t("profile.menu.helpCenter"),
      onPress: () => openLink(HELP_CENTER_URL),
      testID: "profile-help-center",
    },
  ];

  return {
    items,
    signOut: {
      icon: { ios: "rectangle.portrait.and.arrow.right", android: "logout" },
      label: t("auth.signOut.label"),
      onPress: confirmSignOut,
      loading: signOut.isPending,
      destructive: true,
      testID: "profile-sign-out",
    },
  };
};

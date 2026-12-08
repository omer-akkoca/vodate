import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useTranslation } from "react-i18next";

import { logger } from "@src/core/monitoring/logger";
import { useSignOut } from "@src/features/auth";
import { HELP_CENTER_URL, PRIVACY_POLICY_URL } from "@src/shared/constants";

import type { ProfileMenuItemProps } from "../components/ProfileMenuItem";

type MenuItem = Omit<ProfileMenuItemProps, "showDivider"> & { key: string };

const openLink = (url: string) => {
  WebBrowser.openBrowserAsync(url).catch((error: unknown) => {
    logger.error("profile.openLink failed", error);
  });
};

export const useProfileMenu = (): MenuItem[] => {
  const { t } = useTranslation();
  const signOut = useSignOut();

  return [
    {
      key: "edit-profile",
      icon: { ios: "pencil", android: "edit" },
      label: t("profile.menu.editProfile"),
      onPress: () => router.push("/profile/edit"),
      testID: "profile-edit",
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
    {
      key: "sign-out",
      icon: { ios: "rectangle.portrait.and.arrow.right", android: "logout" },
      label: t("auth.signOut.label"),
      onPress: () => signOut.mutate(),
      loading: signOut.isPending,
      testID: "profile-sign-out",
    },
  ];
};

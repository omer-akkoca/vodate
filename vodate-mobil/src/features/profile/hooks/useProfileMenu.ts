import { router } from "expo-router";
import { useState } from "react";
import * as WebBrowser from "expo-web-browser";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";

import { logger } from "@src/core/monitoring/logger";
import { useSignOut } from "@src/features/auth";
import { usePushSignOut } from "@src/features/notifications";
import {
  HELP_CENTER_URL,
  PRIVACY_POLICY_URL,
  TERMS_OF_USE_URL,
} from "@src/shared/constants";
import type { MenuItemProps } from "@src/shared/ui";

import type { MenuEntry } from "../components/MenuSections";
import { useMatchingToggle } from "./useMatchingToggle";

interface ProfileMenu {
  /** Each section is drawn in its own card. */
  sections: MenuEntry[][];
  /** Shown on its own, in the last card; not part of a list, so no `key`. */
  signOut: MenuItemProps;
}

const openLink = (url: string) => {
  WebBrowser.openBrowserAsync(url).catch((error: unknown) => {
    logger.error("profile.openLink failed", error);
  });
};

export const useProfileMenu = (): ProfileMenu => {
  const { t } = useTranslation();
  const signOut = useSignOut();
  const prepareSignOut = usePushSignOut();
  const [isPreparing, setIsPreparing] = useState(false);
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
          onPress: () => {
            setIsPreparing(true);
            // Stop this device's pushes while the session still works.
            void prepareSignOut().finally(() => {
              setIsPreparing(false);
              signOut.mutate();
            });
          },
        },
      ],
    );
  };

  const sections: MenuEntry[][] = [
    [
      {
        key: "edit-profile",
        icon: { ios: "pencil", android: "edit" },
        label: t("profile.menu.editProfile"),
        onPress: () => router.push("/profile/edit"),
        testID: "profile-edit",
      },
      {
        key: "settings",
        icon: { ios: "gearshape", android: "settings" },
        label: t("profile.menu.settings"),
        onPress: () => router.push("/settings"),
        testID: "profile-settings",
      },
    ],
    [
      {
        key: "blocked-users",
        icon: { ios: "hand.raised", android: "block" },
        label: t("profile.menu.blockedUsers"),
        onPress: () => router.push("/blocked-users"),
        testID: "profile-blocked-users",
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
    ],
    [
      {
        key: "help-center",
        icon: { ios: "questionmark.circle", android: "help" },
        label: t("profile.menu.helpCenter"),
        onPress: () => openLink(HELP_CENTER_URL),
        testID: "profile-help-center",
      },
      {
        key: "privacy-policy",
        icon: { ios: "lock.shield", android: "privacy_tip" },
        label: t("profile.menu.privacyPolicy"),
        onPress: () => openLink(PRIVACY_POLICY_URL),
        testID: "profile-privacy-policy",
      },
      {
        key: "terms-of-use",
        icon: { ios: "doc.text", android: "description" },
        label: t("profile.menu.termsOfUse"),
        onPress: () => openLink(TERMS_OF_USE_URL),
        testID: "profile-terms-of-use",
      },
    ],
  ];

  return {
    sections,
    signOut: {
      icon: { ios: "rectangle.portrait.and.arrow.right", android: "logout" },
      label: t("auth.signOut.label"),
      onPress: confirmSignOut,
      loading: isPreparing || signOut.isPending,
      destructive: true,
      testID: "profile-sign-out",
    },
  };
};

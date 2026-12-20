import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import type { MenuEntry } from "../components/MenuSections";
import { useDeleteAccount } from "./useDeleteAccount";
import { useLanguagePicker } from "./useLanguagePreference";
import { useThemePicker } from "./useThemePreference";

/** Settings rows; each section is drawn in its own card. */
export const useSettingsMenu = (): MenuEntry[][] => {
  const { t } = useTranslation();
  const theme = useThemePicker();
  const language = useLanguagePicker();
  const deleteAccount = useDeleteAccount();

  return [
    [
      {
        key: "notifications",
        icon: { ios: "bell", android: "notifications" },
        label: t("profile.settings.notifications"),
        onPress: () => router.push("/notification-settings"),
        testID: "settings-notifications",
      },
      {
        key: "theme",
        icon: { ios: "circle.lefthalf.filled", android: "contrast" },
        label: t("profile.settings.theme"),
        value: theme.label,
        onPress: theme.open,
        testID: "settings-theme",
      },
      {
        key: "language",
        icon: { ios: "globe", android: "language" },
        label: t("profile.settings.language"),
        value: language.label,
        onPress: language.open,
        testID: "settings-language",
      },
    ],
    [
      {
        key: "delete-account",
        icon: { ios: "trash", android: "delete" },
        label: t("profile.settings.deleteAccount"),
        onPress: deleteAccount.confirm,
        loading: deleteAccount.isPending,
        destructive: true,
        testID: "settings-delete-account",
      },
    ],
  ];
};

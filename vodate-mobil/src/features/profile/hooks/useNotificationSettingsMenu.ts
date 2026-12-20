import { useTranslation } from "react-i18next";

import { logger } from "@src/core/monitoring/logger";
import { usePushPermission } from "@src/features/notifications";

import type { MenuEntry } from "../components/MenuSections";
import { useNotificationPreference } from "./useNotificationPreference";

/**
 * Rows of the notification settings screen. When the OS blocks
 * notifications, a first card offers to turn them on.
 */
export const useNotificationSettingsMenu = (): MenuEntry[][] => {
  const { t } = useTranslation();
  const { permission, request, openSettings } = usePushPermission();
  const messages = useNotificationPreference("notify_messages");
  const preview = useNotificationPreference("notify_message_preview");
  const events = useNotificationPreference("notify_new_events");

  const enableSystem = () => {
    const action =
      permission === "undetermined"
        ? request().then(() => undefined)
        : openSettings();
    action.catch((error: unknown) => {
      logger.error("profile.enableNotifications failed", error);
    });
  };

  const systemSection: MenuEntry[][] =
    permission === "denied" || permission === "undetermined"
      ? [
          [
            {
              key: "system",
              icon: { ios: "bell.slash", android: "notifications_off" },
              label: t("profile.notificationSettings.systemOff"),
              value: t("profile.notificationSettings.turnOn"),
              onPress: enableSystem,
              testID: "notification-settings-system",
            },
          ],
        ]
      : [];

  return [
    ...systemSection,
    [
      {
        key: "messages",
        icon: { ios: "message", android: "chat" },
        label: t("profile.notificationSettings.messages"),
        toggle: {
          value: messages.isEnabled,
          onValueChange: messages.setEnabled,
          disabled: !messages.isReady,
        },
        testID: "notification-settings-messages",
      },
      {
        key: "preview",
        icon: { ios: "text.bubble", android: "short_text" },
        label: t("profile.notificationSettings.preview"),
        toggle: {
          value: preview.isEnabled,
          onValueChange: preview.setEnabled,
          disabled: !preview.isReady || !messages.isEnabled,
        },
        testID: "notification-settings-preview",
      },
    ],
    [
      {
        key: "events",
        icon: { ios: "flame", android: "local_fire_department" },
        label: t("profile.notificationSettings.newEvents"),
        toggle: {
          value: events.isEnabled,
          onValueChange: events.setEnabled,
          disabled: !events.isReady,
        },
        testID: "notification-settings-events",
      },
    ],
  ];
};

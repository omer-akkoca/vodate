import { usePathname } from "expo-router";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Alert } from "react-native";

import { logger } from "@src/core/monitoring/logger";

import {
  pushPromptActions,
  selectHasPromptedPush,
} from "../store/pushPrompt.slice";
import {
  useNotificationsDispatch,
  useNotificationsSelector,
} from "./useNotificationsStore";
import { usePushPermission } from "./usePushPermission";

interface Options {
  /** Signed in and past onboarding. */
  enabled: boolean;
}

/**
 * Asks for notification permission the first time the user opens Messages,
 * with an explanation before the OS prompt. Asked once per device; after
 * that, notification settings link to the system settings. Mount once.
 */
export const usePushPermissionPrompt = ({ enabled }: Options) => {
  const { t } = useTranslation();
  const pathname = usePathname();
  const dispatch = useNotificationsDispatch();
  const hasPrompted = useNotificationsSelector(selectHasPromptedPush);
  const { permission, request } = usePushPermission();

  const shouldPrompt =
    enabled &&
    !hasPrompted &&
    permission === "undetermined" &&
    pathname.startsWith("/messages");

  useEffect(() => {
    if (!shouldPrompt) return;
    dispatch(pushPromptActions.prompted());
    Alert.alert(
      t("notifications.prompt.title"),
      t("notifications.prompt.message"),
      [
        { text: t("notifications.prompt.later"), style: "cancel" },
        {
          text: t("notifications.prompt.allow"),
          onPress: () => {
            request().catch((error: unknown) => {
              logger.error("notifications.requestPermission failed", error);
            });
          },
        },
      ],
    );
  }, [shouldPrompt, dispatch, request, t]);
};

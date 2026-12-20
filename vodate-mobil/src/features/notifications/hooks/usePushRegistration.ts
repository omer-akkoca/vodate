import { useEffect, useReducer, useRef } from "react";
import { useTranslation } from "react-i18next";

import { logger } from "@src/core/monitoring/logger";
import { useSession } from "@src/features/auth";

import { registerPushToken } from "../api/notifications.api";
import {
  getExpoPushToken,
  onDevicePushToken,
  pushPlatform,
  setupAndroidChannels,
} from "../api/pushDevice.api";
import { usePushPermission } from "./usePushPermission";

/**
 * Keeps this device's push token registered for the signed-in user, in the
 * app's current language. Never asks for permission itself. Mount once.
 */
export const usePushRegistration = () => {
  const { t, i18n } = useTranslation();
  const { user } = useSession();
  const { permission } = usePushPermission();
  const [tokenVersion, tokenChanged] = useReducer((n: number) => n + 1, 0);
  const lastDeviceToken = useRef<string | null>(null);

  const userId = user?.id;
  const locale = i18n.language === "en" ? "en" : "tr";

  useEffect(() => {
    setupAndroidChannels({
      messages: t("notifications.channels.messages"),
      events: t("notifications.channels.events"),
    }).catch((error: unknown) => {
      logger.error("notifications.setupChannels failed", error);
    });
  }, [t]);

  // Re-register only when the device token really changes: fetching the Expo
  // token below fires this listener as well, which would otherwise restart
  // (and cancel) the registration forever.
  useEffect(
    () =>
      onDevicePushToken((deviceToken) => {
        if (deviceToken === lastDeviceToken.current) return;
        const isRotation = lastDeviceToken.current !== null;
        lastDeviceToken.current = deviceToken;
        if (isRotation) tokenChanged();
      }),
    [],
  );

  useEffect(() => {
    if (!userId || permission !== "granted") return;
    let cancelled = false;

    const register = async () => {
      const token = await getExpoPushToken();
      if (!token || cancelled) {
        if (!token) logger.warn("notifications.register no push token");
        return;
      }
      await registerPushToken(token, pushPlatform(), locale);
    };

    register().catch((error: unknown) => {
      logger.error("notifications.register failed", error);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, permission, locale, tokenVersion]);
};

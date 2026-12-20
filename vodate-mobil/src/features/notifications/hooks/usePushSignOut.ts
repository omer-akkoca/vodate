import { useCallback } from "react";

import { logger } from "@src/core/monitoring/logger";

import { unregisterPushToken } from "../api/notifications.api";
import { getExpoPushToken, getPushPermission } from "../api/pushDevice.api";

const UNREGISTER_TIMEOUT_MS = 3000;

const unregisterThisDevice = async () => {
  if ((await getPushPermission()) !== "granted") return;
  const token = await getExpoPushToken();
  if (token) await unregisterPushToken(token);
};

/**
 * Call before signing out (while the session still works) so this device
 * stops getting the user's pushes. Never throws and gives up after a few
 * seconds, so a bad network can't block sign-out.
 */
export const usePushSignOut = () =>
  useCallback(async () => {
    try {
      await Promise.race([
        unregisterThisDevice(),
        new Promise((resolve) => setTimeout(resolve, UNREGISTER_TIMEOUT_MS)),
      ]);
    } catch (error) {
      logger.warn("notifications.unregister failed", {
        reason: error instanceof Error ? error.name : "unknown",
      });
    }
  }, []);

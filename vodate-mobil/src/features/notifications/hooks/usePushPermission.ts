import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import {
  getPushPermission,
  canAskPushPermission,
  openSystemSettings,
  requestPushPermission,
} from "../api/pushDevice.api";
import type { PushPermission } from "../types";
import { notificationsKeys } from "./queryKeys";

/**
 * OS notification permission. Re-read whenever the app comes back to the
 * foreground (the user may have changed it in Settings).
 */
export const usePushPermission = () => {
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: notificationsKeys.permission(),
    queryFn: getPushPermission,
    staleTime: 0,
    enabled: canAskPushPermission(),
  });

  const request = useCallback(async (): Promise<PushPermission> => {
    const permission = await requestPushPermission();
    queryClient.setQueryData(notificationsKeys.permission(), permission);
    return permission;
  }, [queryClient]);

  return {
    /** `undefined` while loading or off mobile. */
    permission: data,
    request,
    openSettings: openSystemSettings,
  };
};

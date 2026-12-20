import { useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { router, usePathname } from "expo-router";
import { useEffect, useRef } from "react";

import {
  clearLastPushResponse,
  onPushReceived,
  setForegroundPresenter,
} from "../api/pushDevice.api";
import { pushRoute, shouldPresentPush } from "../lib/notificationRoute";
import { notificationsKeys } from "./queryKeys";

interface Options {
  /** True once the signed-in screens are mounted and can be pushed to. */
  canNavigate: boolean;
}

/**
 * Foreground presentation and taps. A tap that started the app is handled
 * as soon as `canNavigate` turns true. Mount once, in the root navigator.
 */
export const useNotificationRouting = ({ canNavigate }: Options) => {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const handledId = useRef<string | null>(null);
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    setForegroundPresenter((data) =>
      shouldPresentPush(data, pathnameRef.current),
    );
  }, []);

  useEffect(
    () =>
      onPushReceived(() => {
        void queryClient.invalidateQueries({
          queryKey: notificationsKeys.all,
        });
      }),
    [queryClient],
  );

  useEffect(() => {
    if (!canNavigate || !response) return;
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) {
      return;
    }
    const { identifier, content } = response.notification.request;
    if (handledId.current === identifier) return;
    handledId.current = identifier;
    clearLastPushResponse();

    // navigate, not push: tapping a message from the conversation already on
    // screen must not stack a second copy of it.
    const route = pushRoute(content.data);
    if (route) router.navigate(route);
  }, [canNavigate, response]);
};

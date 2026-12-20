import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Linking, Platform } from "react-native";

import type { PushPermission } from "../types";

/**
 * Device side of push notifications (expo-notifications). Kept here so hooks
 * never call the native module directly.
 */

const toPermission = (
  status: Notifications.PermissionStatus,
): PushPermission => {
  switch (status) {
    case Notifications.PermissionStatus.GRANTED:
      return "granted";
    case Notifications.PermissionStatus.DENIED:
      return "denied";
    default:
      return "undetermined";
  }
};

export const getPushPermission = async (): Promise<PushPermission> =>
  toPermission((await Notifications.getPermissionsAsync()).status);

/** Shows the OS prompt (only once per install on iOS). */
export const requestPushPermission = async (): Promise<PushPermission> =>
  toPermission((await Notifications.requestPermissionsAsync()).status);

export const openSystemSettings = () => Linking.openSettings();

/** EAS project id; Expo push tokens can't be made without one. */
const getProjectId = (): string | undefined => {
  const fromExtra: unknown = Constants.expoConfig?.extra?.eas?.projectId;
  return typeof fromExtra === "string"
    ? fromExtra
    : (Constants.easConfig?.projectId ?? undefined);
};

export const isPushSupported = () =>
  Device.isDevice && (Platform.OS === "ios" || Platform.OS === "android");

/**
 * This device's Expo push token, or `null` when it can't have one (simulator,
 * no EAS project id). Call only with permission granted.
 */
export const getExpoPushToken = async (): Promise<string | null> => {
  const projectId = getProjectId();
  if (!isPushSupported() || !projectId) return null;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
};

export const pushPlatform = (): "ios" | "android" =>
  Platform.OS === "ios" ? "ios" : "android";

/**
 * Android channels the server sends to (`channelId`). Must exist before the
 * permission prompt on Android 13+. Safe to call again (updates the names).
 */
export const setupAndroidChannels = async (names: {
  messages: string;
  events: string;
}): Promise<void> => {
  if (Platform.OS !== "android") return;
  await Promise.all([
    Notifications.setNotificationChannelAsync("messages", {
      name: names.messages,
      importance: AndroidImportance.HIGH,
    }),
    Notifications.setNotificationChannelAsync("events", {
      name: names.events,
      importance: AndroidImportance.DEFAULT,
    }),
  ]);
};

/**
 * Fires with the device (APNs/FCM) token whenever the OS hands one out. Note
 * that fetching an Expo push token fires it too, even if nothing changed.
 * Returns unsubscribe.
 */
export const onDevicePushToken = (
  listener: (deviceToken: string) => void,
): (() => void) => {
  const subscription = Notifications.addPushTokenListener(({ data }) => {
    if (typeof data === "string") listener(data);
  });
  return () => subscription.remove();
};

/** Fires for every push received while the app is open. */
export const onPushReceived = (listener: () => void): (() => void) => {
  const subscription = Notifications.addNotificationReceivedListener(listener);
  return () => subscription.remove();
};

/** Decides whether a push that arrives in the foreground is shown. */
export const setForegroundPresenter = (
  shouldPresent: (data: unknown) => boolean,
) => {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const show = shouldPresent(notification.request.content.data);
      return {
        shouldShowBanner: show,
        shouldShowList: show,
        shouldPlaySound: show,
        shouldSetBadge: false,
      };
    },
  });
};

export const clearLastPushResponse = () =>
  Notifications.clearLastNotificationResponse();

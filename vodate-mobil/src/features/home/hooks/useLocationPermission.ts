import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { AppState, Linking } from "react-native";

/**
 * `askable`: not granted yet, the system prompt can still be shown.
 * `blocked`: denied for good (or turned off in Settings); only the Settings
 * app can grant it.
 */
export type LocationPermissionStatus =
  "checking" | "granted" | "askable" | "blocked";

const toStatus = ({
  granted,
  canAskAgain,
}: Location.LocationPermissionResponse): LocationPermissionStatus =>
  granted ? "granted" : canAskAgain ? "askable" : "blocked";

/**
 * "While using" location permission. Re-checked whenever the app comes back
 * to the foreground, so a change made in Settings is picked up.
 */
export const useLocationPermission = () => {
  const [status, setStatus] = useState<LocationPermissionStatus>("checking");

  useEffect(() => {
    let cancelled = false;
    const check = () => {
      Location.getForegroundPermissionsAsync()
        .then(toStatus)
        .catch((): LocationPermissionStatus => "askable")
        .then((next) => {
          if (!cancelled) setStatus(next);
        });
    };

    check();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, []);

  return {
    status,
    openSettings: () => void Linking.openSettings(),
  };
};

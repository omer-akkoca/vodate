import { useEffect, useEffectEvent, useState } from "react";

import {
  LocateError,
  type Province,
  useLocateMe,
  useProvinces,
  useSaveProvince,
} from "@src/features/profile";

import { useLocationPermission } from "./useLocationPermission";

const EMPTY: readonly Province[] = [];

/**
 * `locating`: asking for permission / reading the location / saving.
 * `permission`: location permission was not given. `manual`: the device is
 * outside Turkey, so the user picks their province. `error`: the location
 * could not be read or matched, or saving failed.
 */
export type CityProvinceSetupMode =
  "locating" | "permission" | "manual" | "error";

/**
 * Runs while the user's province is unknown: finds it from the device
 * location (or lets the user pick it when abroad) and saves it to the
 * profile. Once saved, the profile refetch shows the map.
 */
export const useCityProvinceSetup = () => {
  const [mode, setMode] = useState<CityProvinceSetupMode>("locating");
  const [provinceId, setProvinceId] = useState<number | null>(null);

  const permission = useLocationPermission();
  const provinces = useProvinces();
  const locate = useLocateMe();
  const save = useSaveProvince();

  const saveProvince = (id: number, onFailMode: CityProvinceSetupMode) =>
    save.mutate(id, { onError: () => setMode(onFailMode) });

  const locateMe = () => {
    save.reset();
    locate.mutate(undefined, {
      onSuccess: ({ provinceId: id }) => saveProvince(id, "error"),
      onError: (error) => {
        const code = error instanceof LocateError ? error.code : null;
        setMode(
          code === "outsideTurkey"
            ? "manual"
            : code === "permissionDenied"
              ? "permission"
              : "error",
        );
      },
    });
  };

  const onMount = useEffectEvent(locateMe);
  useEffect(() => {
    onMount();
  }, []);

  // Coming back from Settings with permission granted: try again.
  const onPermissionGranted = useEffectEvent(() => {
    if (mode === "permission") locateMe();
  });
  useEffect(() => {
    if (permission.status === "granted") onPermissionGranted();
  }, [permission.status]);

  const isBusy = locate.isPending || save.isPending;

  return {
    /** While a lookup or its save is running the loading state is shown. */
    mode: isBusy && mode !== "manual" ? ("locating" as const) : mode,
    /** Permission can only be turned back on in Settings. */
    isPermissionBlocked: permission.status === "blocked",
    openSettings: permission.openSettings,
    retry: locateMe,
    isLocateNotFound:
      locate.error instanceof LocateError && locate.error.code === "notFound",
    isSaveError: save.isError,

    provinces: provinces.data ?? EMPTY,
    isProvincesLoading: provinces.isPending,
    provinceId,
    selectProvince: setProvinceId,
    isSaving: save.isPending,
    canContinue: provinceId !== null && !isBusy,
    continueWithProvince: () => {
      if (provinceId !== null) saveProvince(provinceId, "manual");
    },
  };
};

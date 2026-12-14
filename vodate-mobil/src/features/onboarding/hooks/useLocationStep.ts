import * as Location from "expo-location";
import { useEffect, useEffectEvent, useState } from "react";

import {
  LocateError,
  type LocateErrorCode,
  type Province,
  useLocateMe,
  useProvinces,
} from "@src/features/profile";

import { mapCompleteError } from "../lib/mapCompleteError";
import type { LocationDraft } from "../types";
import { useCompleteOnboarding } from "./useCompleteOnboarding";

const EMPTY: readonly Province[] = [];

/**
 * `checking`: reading the current permission. `auto`: the location is being
 * fetched (permission already granted, or the user tapped "allow"); only a
 * loading state is shown. `choice`: allow location or skip. `manual`: the device is
 * outside Turkey, so the user picks their hometown province from the list.
 */
export type LocationStepMode = "checking" | "auto" | "choice" | "manual";

/**
 * Location step: find the province from the device location and finish
 * onboarding with it, pick it by hand when abroad, or skip without a location.
 * If permission is already granted the lookup starts on its own.
 */
export const useLocationStep = () => {
  const [mode, setMode] = useState<LocationStepMode>("checking");
  const [provinceId, setProvinceId] = useState<number | null>(null);

  const provinces = useProvinces();
  const locate = useLocateMe();
  const complete = useCompleteOnboarding();

  /** Back to the buttons when the automatic attempt fails. */
  const fallBackToChoice = () =>
    setMode((current) => (current === "auto" ? "choice" : current));

  const finish = (location: LocationDraft | null) =>
    complete.mutate(location, { onError: fallBackToChoice });

  const locateMe = () => {
    setMode("auto");
    complete.reset();
    locate.mutate(undefined, {
      onSuccess: finish,
      onError: (error) => {
        if (error instanceof LocateError && error.code === "outsideTurkey") {
          setMode("manual");
        } else {
          fallBackToChoice();
        }
      },
    });
  };

  const onPermissionChecked = useEffectEvent((granted: boolean) => {
    if (granted) locateMe();
    else setMode("choice");
  });

  useEffect(() => {
    let cancelled = false;
    Location.getForegroundPermissionsAsync()
      .then(({ granted }) => granted)
      .catch(() => false)
      .then((granted) => {
        if (!cancelled) onPermissionChecked(granted);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const isBusy = locate.isPending || complete.isPending;
  const locateErrorCode: Exclude<LocateErrorCode, "outsideTurkey"> | null =
    locate.error instanceof LocateError
      ? locate.error.code === "outsideTurkey"
        ? null
        : locate.error.code
      : locate.isError
        ? "unavailable"
        : null;

  return {
    mode,
    locateMe,
    skip: () => {
      locate.reset();
      finish(null);
    },
    isLocating:
      locate.isPending || (complete.isPending && complete.variables !== null),
    isSkipping: complete.isPending && complete.variables === null,
    isBusy,
    /** `outsideTurkey` is not an error message: it opens the manual picker. */
    locateErrorCode,
    completeErrorKey: complete.error ? mapCompleteError(complete.error) : null,

    provinces: provinces.data ?? EMPTY,
    isProvincesLoading: provinces.isPending,
    provinceId,
    selectProvince: setProvinceId,
    canContinue: provinceId !== null && !isBusy,
    continueWithProvince: () => {
      if (provinceId !== null) finish({ provinceId });
    },
  };
};

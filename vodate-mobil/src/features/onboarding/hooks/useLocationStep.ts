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

export type LocationStepMode = "checking" | "auto" | "choice" | "manual";

export const useLocationStep = () => {
  const [mode, setMode] = useState<LocationStepMode>("checking");
  const [provinceId, setProvinceId] = useState<number | null>(null);

  const provinces = useProvinces();
  const locate = useLocateMe();
  const complete = useCompleteOnboarding();

  const fallBackToChoice = () =>
    setMode((current) => (current === "auto" ? "choice" : current));

  const finish = (location: LocationDraft | null) =>
    complete.mutate(location, { onError: fallBackToChoice });

  const startLocate = (showPageLoading: boolean) => {
    if (showPageLoading) setMode("auto");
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
    if (granted) startLocate(true);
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
    locateMe: () => startLocate(false),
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

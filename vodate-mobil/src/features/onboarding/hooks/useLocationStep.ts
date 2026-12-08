import { router } from "expo-router";
import { useState } from "react";

import { useDistricts, useProvinces } from "@src/features/profile";

import { useAppDispatch, useAppSelector } from "@src/store/hooks";
import { mapCompleteError } from "../lib/mapCompleteError";
import {
  onboardingActions,
  selectDistrictId,
  selectProvinceId,
} from "../store/onboarding.slice";
import { useCompleteOnboarding } from "./useCompleteOnboarding";
import { LocateError, useLocateMe } from "./useLocateMe";

export type LocationStepMode = "choice" | "manual";

export const useLocationStep = () => {
  const dispatch = useAppDispatch();
  const [mode, setMode] = useState<LocationStepMode>("choice");
  const provinceId = useAppSelector(selectProvinceId);
  const districtId = useAppSelector(selectDistrictId);

  const provinces = useProvinces();
  const districts = useDistricts(provinceId);
  const locate = useLocateMe();
  const complete = useCompleteOnboarding();

  const locateMe = () => {
    locate.mutate(undefined, {
      onSuccess: (place) => {
        dispatch(onboardingActions.provinceSelected(place.provinceId));
        dispatch(onboardingActions.districtSelected(place.districtId));
        setMode("manual");
      },
      onError: (error) => {
        if (error instanceof LocateError && error.provinceId !== null) {
          dispatch(onboardingActions.provinceSelected(error.provinceId));
        }
        setMode("manual");
      },
    });
  };

  const isBusy = locate.isPending || complete.isPending;

  return {
    mode,
    provinceName:
      provinces.data?.find((province) => province.id === provinceId)?.name ??
      null,
    districtName:
      districts.data?.find((district) => district.id === districtId)?.name ??
      null,
    hasProvince: provinceId !== null,
    locateMe,
    enterManually: () => setMode("manual"),
    openProvincePicker: () => router.push("/onboarding/province-picker"),
    openDistrictPicker: () => router.push("/onboarding/district-picker"),
    isLocating: locate.isPending,
    locateErrorCode:
      locate.error instanceof LocateError
        ? locate.error.code
        : locate.isError
          ? ("unavailable" as const)
          : null,
    canFinish: provinceId !== null && districtId !== null && !isBusy,
    finish: () => {
      if (provinceId !== null && districtId !== null) {
        complete.mutate({ provinceId, districtId });
      }
    },
    skip: () => complete.mutate(null),
    isSaving: complete.isPending && complete.variables !== null,
    isSkipping: complete.isPending && complete.variables === null,
    isBusy,
    completeErrorKey: complete.error ? mapCompleteError(complete.error) : null,
  };
};

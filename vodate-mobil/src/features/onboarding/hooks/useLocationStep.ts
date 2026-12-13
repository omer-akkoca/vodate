import { useCallback, useState } from "react";

import { type Place, useDistricts, useProvinces } from "@src/features/profile";

import {
  useOnboardingDispatch,
  useOnboardingSelector,
} from "./useOnboardingStore";
import { mapCompleteError } from "../lib/mapCompleteError";
import {
  onboardingActions,
  selectDistrictId,
  selectProvinceId,
} from "../store/onboarding.slice";
import { useCompleteOnboarding } from "./useCompleteOnboarding";
import { LocateError, useLocateMe } from "./useLocateMe";

const EMPTY: readonly Place[] = [];

export type LocationStepMode = "choice" | "manual";

export const useLocationStep = () => {
  const dispatch = useOnboardingDispatch();
  const [mode, setMode] = useState<LocationStepMode>("choice");
  const provinceId = useOnboardingSelector(selectProvinceId);
  const districtId = useOnboardingSelector(selectDistrictId);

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

  const selectProvince = useCallback(
    (id: number) => dispatch(onboardingActions.provinceSelected(id)),
    [dispatch],
  );
  const selectDistrict = useCallback(
    (id: number) => dispatch(onboardingActions.districtSelected(id)),
    [dispatch],
  );

  const isBusy = locate.isPending || complete.isPending;

  return {
    mode,
    provinceId,
    districtId,
    provinces: provinces.data ?? EMPTY,
    districts: districts.data ?? EMPTY,
    isProvincesLoading: provinces.isPending,
    isDistrictsLoading: provinceId !== null && districts.isPending,
    selectProvince,
    selectDistrict,
    hasProvince: provinceId !== null,
    locateMe,
    enterManually: () => setMode("manual"),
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

import { useState } from "react";

import { mapCompleteError } from "../lib/mapCompleteError";
import { useCompleteOnboarding } from "./useCompleteOnboarding";
import { LocateError, useLocateMe } from "./useLocateMe";
import { useDistricts, useProvinces } from "./useLocationOptions";

/**
 * Last step. "Allow location" fills province/district from the device; the
 * fields stay editable (and appear for manual choice if locating fails).
 * "Finish" completes onboarding with the location, "Later" without it.
 */
export const useLocationStep = () => {
  const [provinceId, setProvinceId] = useState<number | null>(null);
  const [districtId, setDistrictId] = useState<number | null>(null);
  const [showFields, setShowFields] = useState(false);

  const provinces = useProvinces();
  const districts = useDistricts(provinceId);
  const locate = useLocateMe();
  const complete = useCompleteOnboarding();

  const selectProvince = (id: number) => {
    if (id === provinceId) return;
    setProvinceId(id);
    setDistrictId(null);
  };

  const locateMe = () => {
    locate.mutate(undefined, {
      onSuccess: (place) => {
        setProvinceId(place.provinceId);
        setDistrictId(place.districtId);
      },
      onSettled: () => setShowFields(true),
    });
  };

  const isBusy = locate.isPending || complete.isPending;

  return {
    showFields,
    provinces: provinces.data ?? [],
    districts: districts.data ?? [],
    provinceId,
    districtId,
    selectProvince,
    selectDistrict: setDistrictId,
    locateMe,
    isLocating: locate.isPending,
    locateErrorCode:
      locate.error instanceof LocateError ? locate.error.code : null,
    hasLocateFailed: locate.isError,
    canFinish: provinceId !== null && districtId !== null && !isBusy,
    finish: () => {
      if (provinceId !== null && districtId !== null) {
        complete.mutate({ provinceId, districtId });
      }
    },
    skip: () => complete.mutate(null),
    isCompleting: complete.isPending,
    isBusy,
    completeErrorKey: complete.error ? mapCompleteError(complete.error) : null,
  };
};

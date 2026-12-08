import { router } from "expo-router";
import { useTranslation } from "react-i18next";

import { PlacePickerSheet, useDistricts } from "@src/features/profile";

import { useAppDispatch, useAppSelector } from "@src/store/hooks";
import {
  onboardingActions,
  selectDistrictId,
  selectProvinceId,
} from "../store/onboarding.slice";

/**
 * Form sheet: choose a district of the province in the store; "Save" writes
 * its id to the store.
 */
export const DistrictPickerScreen = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const provinceId = useAppSelector(selectProvinceId);
  const districtId = useAppSelector(selectDistrictId);
  const districts = useDistricts(provinceId);

  return (
    <PlacePickerSheet
      title={t("onboarding.location.picker.districtTitle")}
      places={districts.data ?? []}
      isLoading={provinceId !== null && districts.isPending}
      initialId={districtId}
      onSave={(id) => {
        dispatch(onboardingActions.districtSelected(id));
        router.back();
      }}
    />
  );
};

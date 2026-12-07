import { useTranslation } from "react-i18next";

import { useAppDispatch, useAppSelector } from "@src/store/hooks";
import { PlacePickerSheet } from "../components/PlacePickerSheet";
import { useProvinces } from "../hooks/useLocationOptions";
import { onboardingActions, selectProvinceId } from "../store/onboarding.slice";

/** Form sheet: choose a province; "Save" writes its id to the store. */
export const ProvincePickerScreen = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const provinceId = useAppSelector(selectProvinceId);
  const provinces = useProvinces();

  return (
    <PlacePickerSheet
      title={t("onboarding.location.picker.provinceTitle")}
      places={provinces.data ?? []}
      isLoading={provinces.isPending}
      initialId={provinceId}
      onSave={(id) => dispatch(onboardingActions.provinceSelected(id))}
    />
  );
};

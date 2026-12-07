import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import { BirthDatePicker } from "../components/BirthDatePicker";
import { OnboardingStep } from "../components/OnboardingStep";

import { useAppDispatch, useAppSelector } from "@src/store/hooks";
import { getMaxBirthDate, MIN_BIRTH_DATE } from "../lib/birthDate";
import { onboardingActions, selectBirthDate } from "../store/onboarding.slice";

export const BirthDateScreen = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const savedBirthDate = useAppSelector(selectBirthDate);
  const maxDate = useMemo(() => getMaxBirthDate(new Date()), []);

  const [birthDate, setBirthDate] = useState(savedBirthDate ?? maxDate);

  return (
    <OnboardingStep
      title={t("onboarding.birthDate.title")}
      nextHref="/onboarding/profile"
      onNext={() => dispatch(onboardingActions.birthDateSaved(birthDate))}
    >
      <BirthDatePicker
        value={birthDate}
        minDate={MIN_BIRTH_DATE}
        maxDate={maxDate}
        onChange={setBirthDate}
      />
    </OnboardingStep>
  );
};

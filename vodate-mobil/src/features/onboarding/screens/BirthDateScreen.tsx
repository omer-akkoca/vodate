import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  useOnboardingDispatch,
  useOnboardingSelector,
} from "../hooks/useOnboardingStore";
import { BirthDatePicker } from "../components/BirthDatePicker";
import { OnboardingStep } from "../components/OnboardingStep";

import { getMaxBirthDate, MIN_BIRTH_DATE } from "../lib/birthDate";
import { onboardingActions, selectBirthDate } from "../store/onboarding.slice";

export const BirthDateScreen = () => {
  const { t } = useTranslation();
  const dispatch = useOnboardingDispatch();
  const savedBirthDate = useOnboardingSelector(selectBirthDate);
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

import type { SymbolViewProps } from "expo-symbols";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { GenderOption } from "../components/GenderOption";
import { OnboardingStep } from "../components/OnboardingStep";
import {
  useOnboardingDispatch,
  useOnboardingSelector,
} from "../hooks/useOnboardingStore";
import { onboardingActions, selectGender } from "../store/onboarding.slice";
import type { Gender } from "../types";

type GenderChoice = Extract<Gender, "male" | "female">;

const options: { value: GenderChoice; icon: SymbolViewProps["name"] }[] = [
  { value: "male", icon: { ios: "figure.stand", android: "male" } },
  { value: "female", icon: { ios: "figure.stand.dress", android: "female" } },
];

export const GenderScreen = () => {
  const { t } = useTranslation();
  const dispatch = useOnboardingDispatch();
  const savedGender = useOnboardingSelector(selectGender);

  const [selected, setSelected] = useState<Gender | null>(savedGender);

  return (
    <OnboardingStep
      title={t("onboarding.gender.title")}
      nextHref="/onboarding/birth-date"
      nextDisabled={!selected}
      onNext={() => {
        if (selected) dispatch(onboardingActions.genderSaved(selected));
      }}
    >
      <View accessibilityRole="radiogroup" className="items-center gap-10">
        {options.map(({ value, icon }) => (
          <GenderOption
            key={value}
            label={t(`onboarding.gender.${value}`)}
            icon={icon}
            selected={selected === value}
            onPress={() => setSelected(value)}
          />
        ))}
      </View>
    </OnboardingStep>
  );
};

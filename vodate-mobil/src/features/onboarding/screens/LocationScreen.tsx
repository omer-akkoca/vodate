import { SymbolView } from "expo-symbols";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, Text } from "@src/shared/ui";

import { OnboardingStep } from "../components/OnboardingStep";
import { SelectField } from "../components/SelectField";
import { useLocationStep } from "../hooks/useLocationStep";

export const LocationScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const step = useLocationStep();

  const locateErrorKey = step.hasLocateFailed
    ? (`onboarding.location.errors.${step.locateErrorCode ?? "unavailable"}` as const)
    : null;

  return (
    <OnboardingStep
      footer={
        <View className="gap-2">
          {step.showFields ? (
            <Button
              label={t("onboarding.location.finish")}
              onPress={step.finish}
              disabled={!step.canFinish}
              loading={step.isCompleting}
            />
          ) : (
            <Button
              label={t("onboarding.location.allow")}
              onPress={step.locateMe}
              disabled={step.isBusy}
              loading={step.isLocating}
            />
          )}
          <Button
            variant="text"
            label={t("onboarding.location.later")}
            onPress={step.skip}
            disabled={step.isBusy}
            className="self-center"
            fullWidth={false}
          />
        </View>
      }
    >
      <View className="w-full items-center gap-4">
        <View className="size-24 items-center justify-center rounded-full bg-surface">
          <SymbolView
            name={{ ios: "location.fill", android: "location_on" }}
            size={44}
            tintColor={colors.primary}
          />
        </View>
        <Text variant="title" align="center">
          {t("onboarding.location.title")}
        </Text>
        <Text tone="secondary" align="center">
          {t("onboarding.location.description")}
        </Text>

        {step.showFields ? (
          <View className="mt-4 w-full gap-4">
            {locateErrorKey ? (
              <Text accessibilityRole="alert" variant="caption" tone="danger">
                {t(locateErrorKey)}
              </Text>
            ) : null}
            <SelectField
              label={t("onboarding.location.provinceLabel")}
              placeholder={t("onboarding.location.selectPlaceholder")}
              options={step.provinces}
              selectedId={step.provinceId}
              onChange={step.selectProvince}
              disabled={step.isBusy}
            />
            <SelectField
              label={t("onboarding.location.districtLabel")}
              placeholder={t("onboarding.location.selectPlaceholder")}
              options={step.districts}
              selectedId={step.districtId}
              onChange={step.selectDistrict}
              disabled={step.isBusy || step.provinceId === null}
            />
          </View>
        ) : null}

        {step.completeErrorKey ? (
          <Text accessibilityRole="alert" variant="caption" tone="danger">
            {t(step.completeErrorKey)}
          </Text>
        ) : null}
      </View>
    </OnboardingStep>
  );
};

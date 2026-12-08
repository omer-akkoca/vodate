import { SymbolView } from "expo-symbols";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, SelectSheetField, Text } from "@src/shared/ui";

import { OnboardingStep } from "../components/OnboardingStep";
import { useLocationStep } from "../hooks/useLocationStep";

export const LocationScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const step = useLocationStep();
  const isManual = step.mode === "manual";

  return (
    <OnboardingStep
      footer={
        isManual ? (
          <Button
            label={t("onboarding.location.finish")}
            onPress={step.finish}
            disabled={!step.canFinish}
            loading={step.isSaving}
          />
        ) : undefined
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

        {isManual ? (
          <View className="mt-4 w-full gap-4">
            {step.locateErrorCode ? (
              <Text accessibilityRole="alert" variant="caption" tone="danger">
                {t(`onboarding.location.errors.${step.locateErrorCode}`)}
              </Text>
            ) : null}
            <SelectSheetField
              label={t("onboarding.location.provinceLabel")}
              placeholder={t("onboarding.location.selectPlaceholder")}
              sheetTitle={t("onboarding.location.picker.provinceTitle")}
              items={step.provinces}
              isLoading={step.isProvincesLoading}
              searchable
              value={step.provinceId}
              onChange={step.selectProvince}
              disabled={step.isBusy}
            />
            <SelectSheetField
              label={t("onboarding.location.districtLabel")}
              placeholder={t("onboarding.location.selectPlaceholder")}
              sheetTitle={t("onboarding.location.picker.districtTitle")}
              items={step.districts}
              isLoading={step.isDistrictsLoading}
              value={step.districtId}
              onChange={step.selectDistrict}
              disabled={step.isBusy || !step.hasProvince}
            />
          </View>
        ) : (
          <View className="mt-4 w-full gap-2">
            <Button
              label={t("onboarding.location.allow")}
              onPress={step.locateMe}
              disabled={step.isBusy}
              loading={step.isLocating}
            />
            <Button
              variant="outlined"
              label={t("onboarding.location.manual")}
              onPress={step.enterManually}
              disabled={step.isBusy}
            />
            <Button
              variant="text"
              label={t("onboarding.location.skip")}
              onPress={step.skip}
              disabled={step.isBusy}
              loading={step.isSkipping}
              className="self-center"
              fullWidth={false}
            />
          </View>
        )}

        {step.completeErrorKey ? (
          <Text accessibilityRole="alert" variant="caption" tone="danger">
            {t(step.completeErrorKey)}
          </Text>
        ) : null}
      </View>
    </OnboardingStep>
  );
};

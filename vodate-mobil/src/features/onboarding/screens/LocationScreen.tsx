import { SymbolView } from "expo-symbols";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, SelectSheetField, Text } from "@src/shared/ui";

import { OnboardingStep } from "../components/OnboardingStep";
import { useLocationStep } from "../hooks/useLocationStep";

export const LocationScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const step = useLocationStep();
  const isManual = step.mode === "manual";
  const isPrompt =
    step.mode !== "checking" && step.mode !== "auto" && !isManual;

  return (
    <OnboardingStep
      footer={
        isManual ? (
          <Button
            label={t("onboarding.location.continue")}
            onPress={step.continueWithProvince}
            disabled={!step.canContinue}
            loading={step.isLocating}
          />
        ) : isPrompt ? (
          <Button
            label={t("onboarding.location.allow")}
            onPress={step.locateMe}
            disabled={step.isBusy}
            loading={step.isLocating}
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

        {step.mode === "checking" || step.mode === "auto" ? (
          <View className="mt-4 items-center gap-2">
            <ActivityIndicator color={colors.primary} />
            <Text tone="secondary" align="center">
              {t("onboarding.location.locating")}
            </Text>
          </View>
        ) : isManual ? (
          <View className="mt-4 w-full gap-4">
            <Text align="center">{t("onboarding.location.manualHint")}</Text>
            <View className="gap-4">
              <SelectSheetField
                icon={{ ios: "mappin.and.ellipse", android: "location_on" }}
                label={t("onboarding.location.provinceLabel")}
                placeholder={t("onboarding.location.selectPlaceholder")}
                sheetTitle={t("onboarding.location.provinceSheetTitle")}
                items={step.provinces}
                isLoading={step.isProvincesLoading}
                searchable
                value={step.provinceId}
                onChange={step.selectProvince}
                disabled={step.isBusy}
              />
            </View>
          </View>
        ) : (
          <Button
            variant="text"
            label={t("onboarding.location.skip")}
            onPress={step.skip}
            disabled={step.isBusy}
            loading={step.isSkipping}
            className="self-center"
            fullWidth={false}
          />
        )}

        {step.locateErrorCode ? (
          <Text
            accessibilityRole="alert"
            variant="caption"
            tone="danger"
            align="center"
          >
            {t(`onboarding.location.errors.${step.locateErrorCode}`)}
          </Text>
        ) : null}
        {step.completeErrorKey ? (
          <Text
            accessibilityRole="alert"
            variant="caption"
            tone="danger"
            align="center"
          >
            {t(step.completeErrorKey)}
          </Text>
        ) : null}
      </View>
    </OnboardingStep>
  );
};

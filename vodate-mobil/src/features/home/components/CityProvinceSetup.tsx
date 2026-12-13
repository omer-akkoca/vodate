import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, Text } from "@src/shared/ui";

import { useCityProvinceSetup } from "../hooks/useCityProvinceSetup";
import { LocationPrompt } from "./LocationPrompt";
import { ProvincePicker } from "./ProvincePicker";

export const CityProvinceSetup = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const setup = useCityProvinceSetup();

  switch (setup.mode) {
    case "locating":
      return (
        <View className="items-center gap-2 px-6">
          <ActivityIndicator color={colors.primary} />
          <Text tone="secondary" align="center">
            {t("home.cityTop.locating")}
          </Text>
        </View>
      );

    case "permission":
      return (
        <LocationPrompt
          title={t("home.cityTop.permission.title")}
          description={t(
            setup.isPermissionBlocked
              ? "home.cityTop.permission.blockedDescription"
              : "home.cityTop.permission.description",
          )}
          actionLabel={t(
            setup.isPermissionBlocked
              ? "home.cityTop.permission.openSettings"
              : "home.cityTop.permission.allow",
          )}
          onAction={
            setup.isPermissionBlocked ? setup.openSettings : setup.retry
          }
          isLoading={false}
        />
      );

    case "manual":
      return (
        <View className="w-full gap-4">
          <ProvincePicker
            hint={t("home.cityTop.manualHint")}
            label={t("home.cityTop.provinceLabel")}
            placeholder={t("home.cityTop.selectPlaceholder")}
            sheetTitle={t("home.cityTop.provinceSheetTitle")}
            items={setup.provinces}
            isLoading={setup.isProvincesLoading}
            value={setup.provinceId}
            onChange={setup.selectProvince}
            disabled={setup.isSaving}
          />
          {setup.isSaveError ? (
            <Text
              accessibilityRole="alert"
              variant="caption"
              tone="danger"
              align="center"
              className="px-6"
            >
              {t("home.cityTop.setupError.saveFailed")}
            </Text>
          ) : null}
          <View className="px-6">
            <Button
              label={t("home.cityTop.continue")}
              onPress={setup.continueWithProvince}
              disabled={!setup.canContinue}
              loading={setup.isSaving}
            />
          </View>
        </View>
      );

    case "error":
      return (
        <LocationPrompt
          title={t("home.cityTop.setupError.title")}
          description={t(
            setup.isSaveError
              ? "home.cityTop.setupError.saveFailed"
              : setup.isLocateNotFound
                ? "home.cityTop.setupError.notFound"
                : "home.cityTop.setupError.unavailable",
          )}
          actionLabel={t("home.cityTop.setupError.retry")}
          onAction={setup.retry}
          isLoading={false}
        />
      );
  }
};

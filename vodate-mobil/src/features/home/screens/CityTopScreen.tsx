import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { usePrivateProfile } from "@src/features/profile";
import { BackButton, Text } from "@src/shared/ui";

import { CityProvinceSetup } from "../components/CityProvinceSetup";
import { TurkeyMap } from "../components/TurkeyMap";
import { useCityChampions } from "../hooks/useCityChampions";

export const CityTopScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const privateProfile = usePrivateProfile();

  if (privateProfile.data?.province_id != null) return <CityTopMap />;

  return (
    <View className="flex-1 items-center justify-center bg-background">
      {privateProfile.isPending ? (
        <ActivityIndicator color={colors.primary} />
      ) : privateProfile.isError ? (
        <Text tone="secondary" align="center" className="px-6">
          {t("home.cityTop.error")}
        </Text>
      ) : (
        <CityProvinceSetup />
      )}
      <BackButton
        accessibilityLabel={t("common.actions.back")}
        className="absolute"
        style={{ top: insets.top, left: 16 }}
      />
    </View>
  );
};

const CityTopMap = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const { champions, isLoading, isError } = useCityChampions();

  const privateProfile = usePrivateProfile();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const onSelect = (provinceId: number | null) => {
    if (provinceId === null) return;
    setSelectedId(provinceId);
    router.push({
      pathname: "/city-champion",
      params: { provinceId: String(provinceId) },
    });
  };

  const backButton = (
    <BackButton
      accessibilityLabel={t("common.actions.back")}
      className="absolute"
      style={{ top: insets.top, left: 16 }}
    />
  );

  if (isLoading || privateProfile.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
        {backButton}
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text tone="secondary" align="center">
          {t("home.cityTop.error")}
        </Text>
        {backButton}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <TurkeyMap
        champions={champions}
        selectedId={selectedId}
        focusId={privateProfile.data?.province_id ?? null}
        onSelect={onSelect}
        insets={{ top: insets.top, bottom: insets.bottom }}
        accessibilityLabel={t("home.cityTop.mapLabel", {
          total: champions.size,
        })}
      />
      {backButton}
    </View>
  );
};

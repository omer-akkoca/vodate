import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useProvinces } from "@src/features/profile";

import { CityChampionCard } from "../components/CityChampionCard";
import { useCityChampions } from "../hooks/useCityChampions";

const EDGE = 16;

/**
 * `/city-champion?provinceId=34` (native formSheet): the champion of a
 * province tapped on the city map. Reads the map's cached queries.
 */
export const CityChampionSheetScreen = () => {
  const insets = useSafeAreaInsets();
  const { provinceId } = useLocalSearchParams<{ provinceId: string }>();
  const id = Number(provinceId);
  const { champions, isLoading } = useCityChampions();
  const { data: provinces } = useProvinces();

  const champion = champions.get(id);
  const provinceName = provinces?.find((province) => province.id === id)?.name;
  const isMissing = !isLoading && !champion;

  useEffect(() => {
    if (isMissing && router.canGoBack()) router.back();
  }, [isMissing]);

  if (!champion || !provinceName) return null;

  return (
    <View
      className="px-6 pt-8"
      style={{ paddingBottom: Math.max(insets.bottom, EDGE) }}
    >
      <CityChampionCard provinceName={provinceName} champion={champion} />
    </View>
  );
};

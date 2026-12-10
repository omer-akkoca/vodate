import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatNumber } from "@src/shared/lib/format";
import { Avatar, Text } from "@src/shared/ui";

import { turkishGenitive } from "../lib/turkishGenitive";
import type { CityChampion } from "../types";

const AVATAR_SIZE = 88;

interface CityChampionCardProps {
  provinceName: string;
  champion: CityChampion;
}

/** A province's champion, centered: title, avatar, @username and points. */
export const CityChampionCard = ({
  provinceName,
  champion,
}: CityChampionCardProps) => {
  const { t } = useTranslation();
  const provinceOf = turkishGenitive(provinceName);
  const points = formatNumber(champion.score);

  return (
    <View
      accessible
      accessibilityLabel={t("home.cityTop.cardLabel", {
        province: provinceName,
        provinceOf,
        username: champion.username,
        points,
      })}
      className="items-center gap-4"
    >
      <Text variant="heading" align="center">
        {t("home.cityTop.champion", { province: provinceName, provinceOf })}
      </Text>
      <Avatar
        uri={champion.avatarUrl}
        size={AVATAR_SIZE}
        accessibilityLabel={t("home.monthlyTop.avatarLabel", {
          username: champion.username,
        })}
      />
      <View className="items-center gap-1">
        <Text variant="label" numberOfLines={1}>
          {t("home.monthlyTop.username", { username: champion.username })}
        </Text>
        <Text variant="label" tone="primary">
          {t("home.monthlyTop.points", { points })}
        </Text>
      </View>
    </View>
  );
};

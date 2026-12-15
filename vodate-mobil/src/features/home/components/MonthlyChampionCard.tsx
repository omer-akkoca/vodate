import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { formatNumber } from "@src/shared/lib/format";
import { AppCard, Avatar, Text } from "@src/shared/ui";

import type { LeaderboardEntry } from "../types";

const AVATAR_SIZE = 96;
const BADGE_SIZE = 32;

interface MonthlyChampionCardProps {
  entry: LeaderboardEntry;
}

/** The month's first place: framed avatar with a rank badge, @username and points. */
export const MonthlyChampionCard = ({ entry }: MonthlyChampionCardProps) => {
  const { t } = useTranslation();
  const points = formatNumber(entry.score);

  return (
    <AppCard
      accessible
      accessibilityLabel={t("home.monthlyTop.rowLabel", {
        rank: entry.rank,
        username: entry.username,
        points,
      })}
      className={cn(
        "items-center py-6",
        entry.isMe ? "border-2 border-primary" : "border-2 border-transparent",
      )}
    >
      <View className="rounded-full border-[3px] border-primary">
        <Avatar
          uri={entry.avatarUrl}
          size={AVATAR_SIZE}
          accessibilityLabel={t("home.monthlyTop.avatarLabel", {
            username: entry.username,
          })}
        />
        <View
          className="absolute left-0 right-0 items-center"
          style={{ bottom: -BADGE_SIZE / 2 }}
        >
          <View
            className="items-center justify-center rounded-full bg-primary"
            style={{ width: BADGE_SIZE, height: BADGE_SIZE }}
          >
            <Text variant="label" tone="onPrimary" className="font-bold">
              {formatNumber(entry.rank)}
            </Text>
          </View>
        </View>
      </View>
      <View className="mt-7 items-center gap-1">
        <Text variant="label" numberOfLines={1}>
          {t("home.monthlyTop.username", { username: entry.username })}
        </Text>
        <Text variant="label">{t("home.monthlyTop.points", { points })}</Text>
      </View>
    </AppCard>
  );
};

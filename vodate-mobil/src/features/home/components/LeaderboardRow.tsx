import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { formatNumber } from "@src/shared/lib/format";
import { Avatar, Text } from "@src/shared/ui";

import type { LeaderboardEntry } from "../types";

const AVATAR_SIZE = 40;

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
}

export const LeaderboardRow = ({ entry }: LeaderboardRowProps) => {
  const { t } = useTranslation();
  const points = formatNumber(entry.score);

  return (
    <View
      accessible
      accessibilityLabel={t("home.monthlyTop.rowLabel", {
        rank: entry.rank,
        username: entry.username,
        points,
      })}
      className={cn(
        "flex-row items-center gap-3 rounded-2xl bg-surface px-4 py-3",
        entry.isMe ? "border-2 border-primary" : "border-2 border-transparent",
      )}
    >
      <Text variant="label" tone="secondary" className="min-w-6">
        {t("home.monthlyTop.rank", { rank: entry.rank })}
      </Text>
      <Avatar
        uri={entry.avatarUrl}
        size={AVATAR_SIZE}
        accessibilityLabel={t("home.monthlyTop.avatarLabel", {
          username: entry.username,
        })}
      />
      <Text variant="label" numberOfLines={1} className="flex-1">
        {t("home.monthlyTop.username", { username: entry.username })}
      </Text>
      <Text variant="label" tone="primary">
        {t("home.monthlyTop.points", { points })}
      </Text>
    </View>
  );
};

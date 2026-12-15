import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatNumber } from "@src/shared/lib/format";
import { AppCard, Avatar, Text } from "@src/shared/ui";

import type { LeaderboardEntry } from "../types";

const AVATAR_SIZE = 40;

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
}

export const LeaderboardRow = ({ entry }: LeaderboardRowProps) => {
  const { t } = useTranslation();
  const points = formatNumber(entry.score);

  const Container = entry.isMe ? AppCard : View;

  return (
    <Container
      accessible
      accessibilityLabel={t("home.monthlyTop.rowLabel", {
        rank: entry.rank,
        username: entry.username,
        points,
      })}
      className={
        entry.isMe
          ? "my-2 flex-row items-center gap-3 border-2 border-primary px-5 py-2"
          : "flex-row items-center gap-3"
      }
    >
      <Text variant="label" className="min-w-6 font-bold">
        {formatNumber(entry.rank)}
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
      <Text variant="label">{t("home.monthlyTop.points", { points })}</Text>
    </Container>
  );
};

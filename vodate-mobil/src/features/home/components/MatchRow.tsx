import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatNumber, formatPercent } from "@src/shared/lib/format";
import { Avatar, IconButton, Text } from "@src/shared/ui";

import type { Category, Match } from "../types";

const AVATAR_SIZE = 48;

interface MatchRowProps {
  match: Match;
  /** Slug → category, to label the per-category stats. */
  categories: ReadonlyMap<string, Category>;
  onMessage: (userId: string) => void;
}

export const MatchRow = ({ match, categories, onMessage }: MatchRowProps) => {
  const { t } = useTranslation();
  const overall = formatPercent(match.overallPct);
  const common = t("home.matches.common", {
    count: match.totalCommon,
    formatted: formatNumber(match.totalCommon),
  });

  return (
    <View className="gap-3 rounded-2xl bg-surface px-4 py-3">
      <View className="flex-row items-center gap-3">
        {/* One element for screen readers; the button stays reachable. */}
        <View
          accessible
          accessibilityLabel={t("home.matches.rowLabel", {
            username: match.username,
            overall,
            common,
          })}
          className="flex-1 flex-row items-center gap-3"
        >
          <Avatar
            uri={match.avatarUrl}
            size={AVATAR_SIZE}
            accessibilityLabel={t("home.matches.avatarLabel", {
              username: match.username,
            })}
          />
          <View className="flex-1">
            <Text variant="label" numberOfLines={1}>
              {t("home.matches.username", { username: match.username })}
            </Text>
            <Text variant="caption" tone="secondary">
              {common}
            </Text>
          </View>
        </View>
        <IconButton
          icon={{ ios: "message.fill", android: "chat" }}
          variant="primary"
          onPress={() => onMessage(match.userId)}
          accessibilityLabel={t("home.matches.message", {
            username: match.username,
          })}
          testID={`match-message-${match.userId}`}
        />
      </View>
      <View className="flex-row flex-wrap gap-2">
        <View className="rounded-full bg-background px-3 py-1">
          <Text variant="caption" tone="primary" className="font-semibold">
            {`${t("home.matches.overall")} ${overall}`}
          </Text>
        </View>
        {match.categoryStats.map((stat) => {
          const category = categories.get(stat.slug);
          return (
            <View
              key={stat.slug}
              className="rounded-full bg-background px-3 py-1"
            >
              <Text variant="caption">
                {`${category?.emoji ?? category?.name ?? stat.slug} ${formatPercent(stat.pct)}`}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

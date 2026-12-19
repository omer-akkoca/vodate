import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatNumber, formatPercent } from "@src/shared/lib/format";
import { AppCard, Text } from "@src/shared/ui";

import { MatchBar } from "./MatchBar";

interface OverallMatchCardProps {
  /** 0–100; `null` without common votes. */
  pct: number | null;
  totalCommon: number;
}

/** The overall agreement with the other user. */
export const OverallMatchCard = ({
  pct,
  totalCommon,
}: OverallMatchCardProps) => {
  const { t } = useTranslation();
  const value =
    pct === null ? t("messages.details.noValue") : formatPercent(pct);
  const common =
    totalCommon > 0
      ? t("messages.details.common", {
          count: totalCommon,
          formatted: formatNumber(totalCommon),
        })
      : t("messages.details.noCommon");

  return (
    <AppCard
      className="gap-3"
      accessible
      accessibilityLabel={t("messages.details.overallLabel", { value, common })}
      testID="details-overall"
    >
      <Text variant="label" tone="secondary">
        {t("messages.details.overall")}
      </Text>
      <View className="flex-row items-end justify-between gap-4">
        <Text
          variant="title"
          tone={pct === null ? "tertiary" : "primary"}
          className="tabular-nums"
        >
          {value}
        </Text>
        <Text variant="caption" tone="secondary" className="mb-1 flex-shrink">
          {common}
        </Text>
      </View>
      <MatchBar pct={pct} />
    </AppCard>
  );
};

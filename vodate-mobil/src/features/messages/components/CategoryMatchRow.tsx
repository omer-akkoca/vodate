import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatPercent } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import type { CategoryMatch } from "../types";
import { MatchBar } from "./MatchBar";

interface CategoryMatchRowProps {
  category: CategoryMatch;
}

/** One category's agreement: name, percentage and a bar. */
export const CategoryMatchRow = ({ category }: CategoryMatchRowProps) => {
  const { t } = useTranslation();
  const { name, emoji, pct } = category;
  const label = emoji ? `${emoji} ${name}` : name;
  const value =
    pct === null ? t("messages.details.noValue") : formatPercent(pct);

  return (
    <View
      className="gap-2"
      accessible
      accessibilityLabel={t("messages.details.categoryLabel", { name, value })}
      testID={`details-category-${category.slug}`}
    >
      <View className="flex-row items-center justify-between gap-4">
        <Text numberOfLines={1} className="flex-1">
          {label}
        </Text>
        <Text
          variant="label"
          tone={pct === null ? "tertiary" : "default"}
          className="tabular-nums"
        >
          {value}
        </Text>
      </View>
      <MatchBar pct={pct} />
    </View>
  );
};

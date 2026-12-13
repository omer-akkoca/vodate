import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatPercent } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import { useSliderDraft } from "../hooks/useSliderDraft";
import { THRESHOLD_MAX } from "../lib/matchFilters";
import type { Category } from "../types";
import { NativeSlider } from "./NativeSlider";

interface ThresholdSliderProps {
  category: Category;
  /** 0 = no filter. */
  value: number;
  onChange: (value: number) => void;
}

export const ThresholdSlider = ({
  category,
  value,
  onChange,
}: ThresholdSliderProps) => {
  const { t } = useTranslation();
  const { draft, change, commit } = useSliderDraft(value, onChange);
  const label =
    draft > 0
      ? t("home.matches.thresholdValue", { value: formatPercent(draft) })
      : t("home.matches.noThreshold");

  return (
    <View
      accessible
      accessibilityLabel={`${category.name}: ${label}`}
      className="gap-1"
    >
      <View className="flex-row items-center justify-between gap-3">
        <Text variant="label" numberOfLines={1} className="flex-1">
          {category.emoji
            ? `${category.emoji} ${category.name}`
            : category.name}
        </Text>
        <Text variant="label" tone={draft > 0 ? "primary" : "tertiary"}>
          {label}
        </Text>
      </View>
      <NativeSlider
        value={draft}
        min={0}
        max={THRESHOLD_MAX}
        onValueChange={change}
        onCommit={commit}
      />
    </View>
  );
};

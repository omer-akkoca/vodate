import { View } from "react-native";

import { Text } from "@src/shared/ui";

import { useAgeRangeDraft } from "../hooks/useAgeRangeDraft";
import { AGE_SLIDER_MAX, AGE_SLIDER_MIN } from "../lib/matchFilters";
import type { AgeRangeSliderProps } from "../types";
import { NativeSlider } from "./NativeSlider";

/** SwiftUI has no range slider: one slider per end, each stopping at the other. */
export const AgeRangeSlider = ({
  min,
  max,
  onChange,
  formatAge,
  minLabel,
  maxLabel,
}: AgeRangeSliderProps) => {
  const { draft, change, commit } = useAgeRangeDraft(min, max, onChange);

  return (
    <View className="gap-3">
      <View
        accessible
        accessibilityLabel={`${minLabel}: ${formatAge(draft.min)}`}
      >
        <View className="flex-row justify-between">
          <Text variant="caption" tone="secondary">
            {minLabel}
          </Text>
          <Text variant="label" tone="primary">
            {formatAge(draft.min)}
          </Text>
        </View>
        <NativeSlider
          value={draft.min}
          min={AGE_SLIDER_MIN}
          max={AGE_SLIDER_MAX}
          upperLimit={draft.max}
          onValueChange={(value) => change({ min: value, max: draft.max })}
          onCommit={commit}
        />
      </View>
      <View
        accessible
        accessibilityLabel={`${maxLabel}: ${formatAge(draft.max)}`}
      >
        <View className="flex-row justify-between">
          <Text variant="caption" tone="secondary">
            {maxLabel}
          </Text>
          <Text variant="label" tone="primary">
            {formatAge(draft.max)}
          </Text>
        </View>
        <NativeSlider
          value={draft.max}
          min={AGE_SLIDER_MIN}
          max={AGE_SLIDER_MAX}
          lowerLimit={draft.min}
          onValueChange={(value) => change({ min: draft.min, max: value })}
          onCommit={commit}
        />
      </View>
    </View>
  );
};

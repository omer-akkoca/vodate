import { Host, RangeSlider } from "@expo/ui/jetpack-compose";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { useAgeRangeDraft } from "../hooks/useAgeRangeDraft";
import { AGE_SLIDER_MAX, AGE_SLIDER_MIN } from "../lib/matchFilters";
import type { AgeRangeSliderProps } from "../types";

export const AgeRangeSlider = ({
  min,
  max,
  onChange,
  formatAge,
  minLabel,
  maxLabel,
}: AgeRangeSliderProps) => {
  const { scheme, colors } = useColorScheme();
  const { draft, change, commit } = useAgeRangeDraft(min, max, onChange);

  return (
    <View
      accessible
      accessibilityLabel={`${minLabel}: ${formatAge(draft.min)}, ${maxLabel}: ${formatAge(draft.max)}`}
      className="gap-1"
    >
      <View className="flex-row justify-between">
        <Text variant="label" tone="primary">
          {formatAge(draft.min)}
        </Text>
        <Text variant="label" tone="primary">
          {formatAge(draft.max)}
        </Text>
      </View>
      <Host
        matchContents={{ vertical: true }}
        colorScheme={scheme}
        style={{ width: "100%" }}
      >
        <RangeSlider
          startValue={draft.min}
          endValue={draft.max}
          trackRange={{ start: AGE_SLIDER_MIN, endInclusive: AGE_SLIDER_MAX }}
          steps={AGE_SLIDER_MAX - AGE_SLIDER_MIN - 1}
          colors={{
            thumbColor: colors.primary,
            activeTrackColor: colors.primary,
            inactiveTrackColor: colors.border,
            activeTickColor: "transparent",
            inactiveTickColor: "transparent",
          }}
          onValueChange={(range) =>
            change({
              min: Math.round(range.start),
              max: Math.round(range.endInclusive),
            })
          }
          onValueChangeFinished={commit}
        />
      </Host>
    </View>
  );
};

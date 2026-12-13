import { Host, Slider } from "@expo/ui/jetpack-compose";

import { useColorScheme } from "@src/core/theme";

import type { NativeSliderProps } from "../types";

export const NativeSlider = ({
  value,
  min,
  max,
  lowerLimit,
  upperLimit,
  onValueChange,
  onCommit,
}: NativeSliderProps) => {
  const { scheme, colors } = useColorScheme();

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={scheme}
      style={{ width: "100%" }}
    >
      <Slider
        value={value}
        min={min}
        max={max}
        // Whole numbers: one stop per value between the ends.
        steps={max - min - 1}
        lowerLimit={lowerLimit}
        upperLimit={upperLimit}
        colors={{
          thumbColor: colors.primary,
          activeTrackColor: colors.primary,
          inactiveTrackColor: colors.border,
          activeTickColor: "transparent",
          inactiveTickColor: "transparent",
        }}
        onValueChange={(next) => onValueChange(Math.round(next))}
        onValueChangeFinished={onCommit}
      />
    </Host>
  );
};

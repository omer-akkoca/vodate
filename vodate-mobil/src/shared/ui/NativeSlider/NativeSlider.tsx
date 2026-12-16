import Slider from "@react-native-community/slider";

import { useColorScheme } from "@src/core/theme";

import type { NativeSliderProps } from "./types";

/** Android: platform SeekBar via @react-native-community/slider. */
export const NativeSlider = ({
  value,
  min,
  max,
  lowerLimit,
  upperLimit,
  onValueChange,
  onCommit,
}: NativeSliderProps) => {
  const { colors } = useColorScheme();

  return (
    <Slider
      style={{ width: "100%", height: 40 }}
      value={value}
      minimumValue={min}
      maximumValue={max}
      step={1}
      lowerLimit={lowerLimit}
      upperLimit={upperLimit}
      minimumTrackTintColor={colors.primary}
      maximumTrackTintColor={colors.border}
      thumbTintColor={colors.primary}
      onValueChange={(next) => onValueChange(Math.round(next))}
      onSlidingComplete={onCommit}
    />
  );
};

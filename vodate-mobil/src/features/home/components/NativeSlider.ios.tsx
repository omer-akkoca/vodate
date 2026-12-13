import { Host, Slider } from "@expo/ui/swift-ui";
import { tint } from "@expo/ui/swift-ui/modifiers";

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
        step={1}
        lowerLimit={lowerLimit}
        upperLimit={upperLimit}
        onValueChange={(next) => onValueChange(Math.round(next))}
        onEditingChanged={(isEditing) => {
          if (!isEditing) onCommit();
        }}
        modifiers={[tint(colors.primary)]}
      />
    </Host>
  );
};

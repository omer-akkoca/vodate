import { Host, Toggle as SwiftToggle } from "@expo/ui/swift-ui";
import {
  accessibilityLabel as a11yLabel,
  disabled as disabledModifier,
  labelsHidden,
  tint,
} from "@expo/ui/swift-ui/modifiers";

import { useColorScheme } from "@src/core/theme";

import type { ToggleProps } from "./types";

export const Toggle = ({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  testID,
}: ToggleProps) => {
  const { scheme, colors } = useColorScheme();

  return (
    <Host matchContents colorScheme={scheme} testID={testID}>
      <SwiftToggle
        isOn={value}
        onIsOnChange={onValueChange}
        modifiers={[
          labelsHidden(),
          tint(colors.primary),
          disabledModifier(disabled),
          ...(accessibilityLabel ? [a11yLabel(accessibilityLabel)] : []),
        ]}
      />
    </Host>
  );
};

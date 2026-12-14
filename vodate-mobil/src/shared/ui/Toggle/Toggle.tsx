import { Host, Switch } from "@expo/ui/jetpack-compose";
import {
  semantics,
  testID as testIDModifier,
} from "@expo/ui/jetpack-compose/modifiers";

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
    <Host matchContents colorScheme={scheme}>
      <Switch
        value={value}
        enabled={!disabled}
        onCheckedChange={onValueChange}
        colors={{
          checkedTrackColor: colors.primary,
          checkedThumbColor: colors["primary-foreground"],
        }}
        modifiers={[
          ...(accessibilityLabel
            ? [semantics({ contentDescription: accessibilityLabel })]
            : []),
          ...(testID ? [testIDModifier(testID)] : []),
        ]}
      />
    </Host>
  );
};

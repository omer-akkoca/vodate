import {
  Host,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Text,
} from "@expo/ui/jetpack-compose";
import { testID as testIDModifier } from "@expo/ui/jetpack-compose/modifiers";

import { useColorScheme } from "@src/core/theme";

import type { MessageTabsProps } from "./types";

/** Material segmented buttons; the selected one is primary with white text. */
export const MessageTabs = ({
  values,
  selectedIndex,
  onChange,
  testID,
}: MessageTabsProps) => {
  const { scheme, colors } = useColorScheme();

  return (
    <Host matchContents={{ vertical: true }} colorScheme={scheme}>
      <SingleChoiceSegmentedButtonRow
        modifiers={testID ? [testIDModifier(testID)] : undefined}
      >
        {values.map((label, index) => (
          <SegmentedButton
            key={index}
            selected={index === selectedIndex}
            onClick={() => onChange(index)}
            colors={{
              activeContainerColor: colors.primary,
              activeContentColor: colors["primary-foreground"],
            }}
          >
            <SegmentedButton.Label>
              <Text>{label}</Text>
            </SegmentedButton.Label>
          </SegmentedButton>
        ))}
      </SingleChoiceSegmentedButtonRow>
    </Host>
  );
};

import { SegmentedControl } from "@expo/ui/community/segmented-control";

import { useColorScheme } from "@src/core/theme";

import type { MessageTabsProps } from "./types";

export const MessageTabs = ({
  values,
  selectedIndex,
  onChange,
  testID,
}: MessageTabsProps) => {
  const { scheme, colors } = useColorScheme();

  return (
    <SegmentedControl
      values={values}
      selectedIndex={selectedIndex}
      appearance={scheme}
      tintColor={colors.primary}
      onChange={({ nativeEvent }) => onChange(nativeEvent.selectedSegmentIndex)}
      testID={testID}
    />
  );
};

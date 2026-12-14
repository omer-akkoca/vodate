import { StyleSheet, View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

interface OrDividerProps {
  label: string;
  className?: string;
}

/** "or" label between two hairline separators. */
export const OrDivider = ({ label, className }: OrDividerProps) => (
  <View className={cn("flex-row items-center gap-3", className)}>
    <View className="flex-1 bg-separator" style={styles.line} />
    <Text variant="caption" tone="secondary">
      {label}
    </Text>
    <View className="flex-1 bg-separator" style={styles.line} />
  </View>
);

const styles = StyleSheet.create({
  line: { height: StyleSheet.hairlineWidth },
});

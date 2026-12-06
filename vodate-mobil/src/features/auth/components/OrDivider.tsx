import { View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

interface OrDividerProps {
  label: string;
  className?: string;
}

export const OrDivider = ({ label, className }: OrDividerProps) => (
  <View className={cn("flex-row items-center gap-3", className)}>
    <View className="h-px flex-1 bg-border" />
    <Text variant="caption" tone="secondary">
      {label}
    </Text>
    <View className="h-px flex-1 bg-border" />
  </View>
);

import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { PropsWithChildren } from "react";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";

import { Text } from "./Text";

export type EmptyStateProps = PropsWithChildren<{
  icon: SymbolViewProps["name"];
  title: string;
  description: string;
  testID?: string;
}>;

/**
 * Icon, title and description for an empty or blocked screen. An optional
 * action (e.g. a `Button`) goes in `children`. Center it with the parent.
 */
export const EmptyState = ({
  icon,
  title,
  description,
  testID,
  children,
}: EmptyStateProps) => {
  const { colors } = useColorScheme();

  return (
    <View className="w-full items-center gap-4 px-6" testID={testID}>
      <View className="size-24 items-center justify-center rounded-full bg-surface">
        <SymbolView name={icon} size={44} tintColor={colors.primary} />
      </View>
      <Text variant="heading" align="center">
        {title}
      </Text>
      <Text tone="secondary" align="center">
        {description}
      </Text>
      {children}
    </View>
  );
};

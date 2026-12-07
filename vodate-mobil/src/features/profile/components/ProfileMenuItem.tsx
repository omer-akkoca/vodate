import type { SymbolViewProps } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

export interface ProfileMenuItemProps {
  icon: SymbolViewProps["name"];
  label: string;
  onPress: () => void;
  loading?: boolean;
  showDivider?: boolean;
  testID?: string;
}

const ICON_SIZE = 22;
const CHEVRON_SIZE = 16;

export const ProfileMenuItem = ({
  icon,
  label,
  onPress,
  loading = false,
  showDivider = false,
  testID,
}: ProfileMenuItemProps) => {
  const { colors } = useColorScheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading, disabled: loading }}
      disabled={loading}
      onPress={onPress}
      testID={testID}
      className={cn(
        "flex-row items-center gap-4 py-4 active:opacity-60",
        showDivider && "border-b border-border",
      )}
    >
      <SymbolView name={icon} size={ICON_SIZE} tintColor={colors.primary} />
      <Text className="flex-1">{label}</Text>
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <SymbolView
          name={{ ios: "chevron.right", android: "chevron_right" }}
          size={CHEVRON_SIZE}
          tintColor={colors.primary}
        />
      )}
    </Pressable>
  );
};

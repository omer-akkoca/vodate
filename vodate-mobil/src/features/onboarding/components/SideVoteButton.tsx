import { ActivityIndicator, Pressable } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

interface SideVoteButtonProps {
  name: string;
  accessibilityLabel: string;
  loading: boolean;
  disabled: boolean;
  onPress: () => void;
}

/** One side of a starter event; tapping it casts the vote. */
export const SideVoteButton: React.FC<SideVoteButtonProps> = ({
  name,
  accessibilityLabel,
  loading,
  disabled,
  onPress,
}) => {
  const { colors } = useColorScheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, busy: loading }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "min-h-14 flex-1 items-center justify-center rounded-2xl bg-primary px-3 py-2 shadow-sm active:opacity-80",
        disabled && !loading && "opacity-50",
      )}
    >
      {loading ? (
        <ActivityIndicator color={colors["primary-foreground"]} />
      ) : (
        <Text
          variant="button"
          tone="onPrimary"
          align="center"
          numberOfLines={2}
        >
          {name}
        </Text>
      )}
    </Pressable>
  );
};

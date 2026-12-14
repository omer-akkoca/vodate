import type { SocialIconProps } from "@assets/vector/socialIcons";
import type { ComponentType } from "react";
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

const ICON_SIZE = 22;

interface SocialSignInRowProps {
  provider: ComponentType<SocialIconProps>;
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  showDivider?: boolean;
}

export const SocialSignInRow = ({
  provider: Provider,
  label,
  onPress,
  loading = false,
  disabled = false,
  showDivider = false,
}: SocialSignInRowProps) => {
  const { colors } = useColorScheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      className={cn(
        "min-h-14 flex-row items-center justify-center gap-3 py-2 active:opacity-60",
        disabled && !loading && "opacity-50",
        showDivider && "border-separator",
      )}
      style={showDivider ? styles.divider : undefined}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <>
          <Provider size={ICON_SIZE} color={colors.foreground} />
          <Text>{label}</Text>
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  divider: { borderBottomWidth: StyleSheet.hairlineWidth },
});

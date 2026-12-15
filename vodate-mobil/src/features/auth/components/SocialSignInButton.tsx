import type { SocialIconProps } from "@assets/vector/socialIcons";
import type { ComponentType } from "react";
import { ActivityIndicator, Pressable } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

const ICON_SIZE = 24;

interface SocialSignInButtonProps {
  provider: ComponentType<SocialIconProps>;
  /** Not rendered (logo only); used as the button's accessibility label. */
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

/** Round, logo-only sign-in button. */
export const SocialSignInButton = ({
  provider: Provider,
  label,
  onPress,
  loading = false,
  disabled = false,
}: SocialSignInButtonProps) => {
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
        "size-14 items-center justify-center rounded-full border border-border bg-app-card active:opacity-60",
        disabled && !loading && "opacity-50",
      )}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <Provider size={ICON_SIZE} color={colors.foreground} />
      )}
    </Pressable>
  );
};

import type { SocialIconProps } from "@assets/vector/socialIcons";
import type { ComponentType } from "react";
import { ActivityIndicator, Pressable } from "react-native";
import { tv } from "tailwind-variants";

import { Text } from "@src/shared/ui";

const pill = tv({
  slots: {
    base: "h-12 w-full flex-row items-center justify-center gap-2 rounded-full bg-social px-6 shadow-sm active:opacity-80",
    content: "text-social-foreground",
  },
  variants: {
    disabled: {
      true: { base: "opacity-50" },
    },
  },
});

interface SocialPillButtonProps {
  provider: ComponentType<SocialIconProps>;
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

export const SocialPillButton = ({
  provider,
  label,
  onPress,
  loading = false,
  disabled = false,
}: SocialPillButtonProps) => {
  const isDisabled = disabled || loading;
  const { base, content } = pill({ disabled: isDisabled });
  const Provider = provider;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      className={base()}
    >
      {loading ? (
        <ActivityIndicator className={content()} />
      ) : (
        <>
          <Provider size={20} />
          <Text variant="button" className={content()}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
};

import { ActivityIndicator, Pressable } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { useColorScheme, type ColorToken } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text, type TextTone } from "@src/shared/ui";

const button = tv({
  base: "h-12 w-full flex-row items-center justify-center gap-2 rounded-xl px-4 active:opacity-80",
  variants: {
    variant: {
      primary: "bg-primary",
      x: "bg-foreground",
      google: "border border-border bg-surface",
      destructive: "border border-border bg-surface",
    },
    disabled: {
      true: "opacity-50",
    },
  },
  defaultVariants: { variant: "primary" },
});

type ButtonVariant = NonNullable<VariantProps<typeof button>["variant"]>;

/** Label tone and spinner color that sit on each button background. */
const content: Record<ButtonVariant, { tone: TextTone; spinner: ColorToken }> = {
  primary: { tone: "onPrimary", spinner: "primary-foreground" },
  x: { tone: "inverse", spinner: "background" },
  google: { tone: "default", spinner: "foreground" },
  destructive: { tone: "danger", spinner: "danger" },
};

interface AuthButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export const AuthButton = ({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  className,
}: AuthButtonProps) => {
  const { colors } = useColorScheme();
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      className={cn(button({ variant, disabled: isDisabled }), className)}
    >
      {loading ? (
        <ActivityIndicator color={colors[content[variant].spinner]} />
      ) : (
        <Text variant="button" tone={content[variant].tone}>
          {label}
        </Text>
      )}
    </Pressable>
  );
};

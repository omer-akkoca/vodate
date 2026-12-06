import { ActivityIndicator, Pressable } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { useColorScheme, type ColorToken } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

import { Text, type TextTone } from "./Text";

const button = tv({
  base: "h-12 flex-row items-center justify-center rounded-full px-6 active:opacity-80",
  variants: {
    variant: {
      fill: "bg-primary shadow-sm",
      outlined: "border-[1.5px] border-primary",
      text: "",
    },
    fullWidth: {
      true: "w-full",
      false: "self-start",
    },
    disabled: {
      true: "opacity-50",
    },
  },
  defaultVariants: { variant: "fill", fullWidth: true },
});

export type ButtonVariant = NonNullable<VariantProps<typeof button>["variant"]>;

const content: Record<ButtonVariant, { tone: TextTone; spinner: ColorToken }> =
  {
    fill: { tone: "onPrimary", spinner: "primary-foreground" },
    outlined: { tone: "primary", spinner: "primary" },
    text: { tone: "primary", spinner: "primary" },
  };

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
  accessibilityLabel?: string;
  testID?: string;
}

export const Button = ({
  label,
  onPress,
  variant = "fill",
  loading = false,
  disabled = false,
  fullWidth = true,
  className,
  accessibilityLabel,
  testID,
}: ButtonProps) => {
  const { colors } = useColorScheme();
  const isDisabled = disabled || loading;
  const { tone, spinner } = content[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      className={cn(
        button({ variant, fullWidth, disabled: isDisabled }),
        className,
      )}
    >
      {loading ? (
        <ActivityIndicator color={colors[spinner]} />
      ) : (
        <Text variant="button" tone={tone}>
          {label}
        </Text>
      )}
    </Pressable>
  );
};

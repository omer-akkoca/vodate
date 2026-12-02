import { ActivityIndicator, Platform, Pressable } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { useColorScheme, type ColorToken } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

import { Text, type TextTone } from "./Text";

/**
 * App-wide button. `fill` is the main action, `outlined` the secondary one,
 * `text` a low-emphasis link-like action. Knows nothing about i18n: pass an
 * already translated `label`.
 */
/**
 * Platform-native metrics.
 * iOS (HIG, large control): 50pt tall, 12pt corners, 17pt semibold label.
 * Android (Material 3 common button): 40dp tall, fully rounded,
 * labelLarge = 14sp / 20sp line height / medium (500) / 0.1sp tracking.
 */
const native = Platform.select({
  ios: {
    container: "h-[50px] rounded-xl px-5",
    label: "text-[17px] leading-[22px] font-semibold",
  },
  default: {
    container: "h-10 rounded-full px-6",
    label: "text-sm leading-5 font-medium tracking-[0.1px]",
  },
});

const button = tv({
  base: cn("flex-row items-center justify-center active:opacity-80", native.container),
  variants: {
    variant: {
      fill: "bg-primary",
      outlined: "border border-primary",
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

/** Label tone and spinner color for each variant; they always match. */
const content: Record<ButtonVariant, { tone: TextTone; spinner: ColorToken }> = {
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
      className={cn(button({ variant, fullWidth, disabled: isDisabled }), className)}
    >
      {loading ? (
        <ActivityIndicator color={colors[spinner]} />
      ) : (
        <Text variant="button" tone={tone} className={native.label}>
          {label}
        </Text>
      )}
    </Pressable>
  );
};

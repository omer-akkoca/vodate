// eslint-disable-next-line no-restricted-imports
import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@src/shared/lib/cn";

const text = tv({
  base: "font-sans",
  variants: {
    variant: {
      title: "text-3xl font-semibold",
      heading: "text-2xl font-semibold",
      body: "text-base",
      button: "text-[16px] leading-[22px] font-semibold tracking-[-0.43px]",
      label: "text-sm font-medium",
      caption: "text-sm",
    },
    tone: {
      default: "text-foreground",
      secondary: "text-foreground-secondary",
      tertiary: "text-foreground-tertiary",
      quaternary: "text-foreground-quaternary",
      danger: "text-danger",
      primary: "text-primary",
      onPrimary: "text-primary-foreground",
      onCard: "text-card-foreground",
      inputLabel: "text-input-label",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    variant: "body",
    tone: "default",
  },
});

type TextVariants = VariantProps<typeof text>;

export type TextVariant = NonNullable<TextVariants["variant"]>;
export type TextTone = NonNullable<TextVariants["tone"]>;
export type TextAlign = NonNullable<TextVariants["align"]>;

export interface TextProps extends Omit<RNTextProps, "className"> {
  variant?: TextVariant;
  tone?: TextTone;
  align?: TextAlign;
  className?: string;
}

export const Text = ({
  variant,
  tone,
  align,
  className,
  ...props
}: TextProps) => (
  <RNText
    className={cn(text({ variant, tone, align }), className)}
    {...props}
  />
);

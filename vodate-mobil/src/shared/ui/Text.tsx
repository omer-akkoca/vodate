// eslint-disable-next-line no-restricted-imports
import { Text as RNText, type TextProps as RNTextProps } from "react-native";
import { tv, type VariantProps } from "tailwind-variants";

import { cn } from "@src/shared/lib/cn";

const text = tv({
  base: "font-sans",
  variants: {
    variant: {
      title: "text-3xl font-bold",
      heading: "text-xl font-semibold",
      body: "text-base",
      button: "text-base font-medium",
      label: "text-sm font-medium",
      caption: "text-sm",
    },
    tone: {
      default: "text-foreground",
      muted: "text-muted",
      danger: "text-danger",
      primary: "text-primary",
      onPrimary: "text-primary-foreground",
      inverse: "text-background",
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

export interface TextProps extends Omit<RNTextProps, "className"> {
  variant?: TextVariant;
  tone?: TextTone;
  align?: NonNullable<TextVariants["align"]>;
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

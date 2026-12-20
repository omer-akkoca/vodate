import type { PropsWithChildren } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { cn } from "@src/shared/lib/cn";

import { AppCard } from "./AppCard";

const BOTTOM_SPACING = 16;

export type StickyFooterProps = PropsWithChildren<{
  atBottomEdge?: boolean;
}>;

export const StickyFooter = ({
  children,
  atBottomEdge = true,
}: StickyFooterProps) => {
  const insets = useSafeAreaInsets();

  return (
    <AppCard
      className={cn(
        "rounded-none border-t border-border",
        atBottomEdge && "shadow-sm",
      )}
      style={{
        paddingBottom: (atBottomEdge ? insets.bottom : 0) + BOTTOM_SPACING,
      }}
    >
      {children}
    </AppCard>
  );
};

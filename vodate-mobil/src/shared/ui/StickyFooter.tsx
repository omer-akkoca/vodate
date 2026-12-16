import type { PropsWithChildren } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppCard } from "./AppCard";

const BOTTOM_SPACING = 16;

export type StickyFooterProps = PropsWithChildren;

export const StickyFooter = ({ children }: StickyFooterProps) => {
  const insets = useSafeAreaInsets();

  return (
    <AppCard
      className="rounded-none border-t border-border shadow-sm"
      style={{ paddingBottom: insets.bottom + BOTTOM_SPACING }}
    >
      {children}
    </AppCard>
  );
};

import { StyleSheet, View, type ViewProps } from "react-native";

import { cn } from "@src/shared/lib/cn";

export interface AppCardProps extends ViewProps {
  className?: string;
}

export const AppCard = ({ className, style, ...rest }: AppCardProps) => (
  <View
    className={cn("rounded-[26px] bg-app-card p-4", className)}
    style={[styles.card, style]}
    {...rest}
  />
);

const styles = StyleSheet.create({
  card: { borderCurve: "continuous" },
});

import { router } from "expo-router";
import type { StyleProp, ViewStyle } from "react-native";

import { IconButton } from "./IconButton";

export interface BackButtonProps {
  accessibilityLabel: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export const BackButton = ({
  accessibilityLabel,
  className,
  style,
}: BackButtonProps) => (
  <IconButton
    icon={{ ios: "chevron.left", android: "chevron_left" }}
    onPress={() => router.back()}
    accessibilityLabel={accessibilityLabel}
    className={className}
    style={style}
  />
);

import { Pressable } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

interface HomeCardProps {
  label: string;
  className: string;
  onPress: () => void;
  testID?: string;
}

export const HomeCard: React.FC<HomeCardProps> = ({
  label,
  className,
  onPress,
  testID,
}) => (
  <Pressable
    accessibilityRole="button"
    onPress={onPress}
    testID={testID}
    className={cn(
      "flex-1 justify-end rounded-3xl p-5 shadow-sm active:opacity-80",
      className,
    )}
  >
    <Text variant="heading" tone="onCard">
      {label}
    </Text>
  </Pressable>
);

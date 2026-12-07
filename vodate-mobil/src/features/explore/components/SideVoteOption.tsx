import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { cn } from "@src/shared/lib/cn";
import { formatPercent } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import type { SideResult } from "../types";

const FILL_DURATION_MS = 600;

interface SideVoteOptionProps {
  name: string;
  /** Present once the user has voted. */
  result: SideResult | null;
  disabled: boolean;
  onPress: () => void;
}

export const SideVoteOption: React.FC<SideVoteOptionProps> = ({
  name,
  result,
  disabled,
  onPress,
}) => {
  const fill = useSharedValue(0);
  const percentage = result?.percentage ?? 0;

  useEffect(() => {
    fill.value = withTiming(percentage, { duration: FILL_DURATION_MS });
  }, [fill, percentage]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value}%` }));
  const isMyVote = result?.isMyVote ?? false;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: isMyVote }}
      disabled={disabled}
      onPress={onPress}
      className="h-12 w-full justify-center overflow-hidden rounded-xl border border-border active:opacity-70"
    >
      {result ? (
        <Animated.View
          className="absolute bottom-0 left-0 top-0 bg-primary"
          style={fillStyle}
        />
      ) : null}
      <View className="flex-row items-center justify-between gap-3 px-4">
        <Text
          variant="label"
          numberOfLines={1}
          className={cn("shrink", isMyVote && "font-semibold")}
        >
          {name}
        </Text>
        {result ? (
          <Text variant="label" className={cn(isMyVote && "font-semibold")}>
            {formatPercent(result.percentage)}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

import { SymbolView } from "expo-symbols";
import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { formatPercent } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import type { SideResult } from "../types";

const FILL_DURATION_MS = 600;

interface SideVoteOptionProps {
  name: string;
  /** Present once the user has voted. */
  result: SideResult | null;
  /** Most-voted side; highlighted in primary once results are shown. */
  isWinner: boolean;
  disabled: boolean;
  onPress: () => void;
}

export const SideVoteOption: React.FC<SideVoteOptionProps> = ({
  name,
  result,
  isWinner,
  disabled,
  onPress,
}) => {
  const { colors } = useColorScheme();
  const fill = useSharedValue(0);
  const percentage = result?.percentage ?? 0;

  useEffect(() => {
    fill.value = withTiming(percentage, { duration: FILL_DURATION_MS });
  }, [fill, percentage]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value}%` }));
  const isMyVote = result?.isMyVote ?? false;
  const isLeading = result !== null && isWinner;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: isMyVote }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "min-h-12 w-full justify-center overflow-hidden rounded-[10px] border bg-background active:opacity-70",
        isLeading ? "border-primary" : "border-border",
        disabled && !result && "opacity-50",
      )}
    >
      {result ? (
        <Animated.View
          className={cn(
            "absolute bottom-0 left-0 top-0",
            isLeading ? "bg-primary/25" : "bg-foreground/10",
          )}
          style={fillStyle}
        />
      ) : null}
      <View className="flex-row items-center justify-between gap-3 px-4 py-3">
        <View className="shrink flex-row items-center gap-2">
          {isMyVote ? (
            <SymbolView
              name={{ ios: "checkmark.circle.fill", android: "check_circle" }}
              size={18}
              tintColor={isLeading ? colors.primary : colors.foreground}
            />
          ) : null}
          <Text
            numberOfLines={2}
            tone={isLeading ? "primary" : "default"}
            className={cn("shrink font-medium", isLeading && "font-semibold")}
          >
            {name}
          </Text>
        </View>
        {result ? (
          <Text
            tone={isLeading ? "primary" : "secondary"}
            className={cn("font-medium", isLeading && "font-semibold")}
          >
            {formatPercent(result.percentage)}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
};

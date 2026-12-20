import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

const BUTTON_SIZE = 44;
const ICON_SIZE = 20;

const HAS_LIQUID_GLASS = isLiquidGlassAvailable();

export interface IconButtonProps {
  icon: SymbolViewProps["name"];
  onPress: () => void;
  accessibilityLabel: string;
  /** "primary": solid primary circle for a row's main action. */
  variant?: "default" | "primary";
  disabled?: boolean;
  /** Small dot at the top right (e.g. unread items). */
  showBadge?: boolean;
  className?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const IconButton = ({
  icon,
  onPress,
  accessibilityLabel,
  variant = "default",
  disabled = false,
  showBadge = false,
  className,
  style,
  testID,
}: IconButtonProps) => {
  const { scheme, colors } = useColorScheme();
  const isPrimary = variant === "primary";
  const hasGlass = HAS_LIQUID_GLASS && !isPrimary;

  const symbol = (
    <SymbolView
      name={icon}
      size={ICON_SIZE}
      weight="semibold"
      tintColor={colors[isPrimary ? "primary-foreground" : "foreground"]}
    />
  );

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      className={cn(
        "rounded-full",
        !hasGlass && "active:opacity-80",
        disabled && "opacity-50",
        className,
      )}
      style={style}
    >
      {hasGlass ? (
        <GlassView
          isInteractive
          glassEffectStyle="regular"
          colorScheme={scheme}
          style={styles.circle}
        >
          {symbol}
        </GlassView>
      ) : (
        <View
          className={
            isPrimary
              ? "bg-primary"
              : "border border-border bg-app-card shadow-sm"
          }
          style={styles.circle}
        >
          {symbol}
        </View>
      )}
      {showBadge ? (
        <View
          pointerEvents="none"
          className="absolute right-0.5 top-0.5 size-3 rounded-full border-2 border-app-card bg-danger"
        />
      ) : null}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  circle: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});

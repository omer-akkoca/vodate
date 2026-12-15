import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "./Text";

const ICON_SIZE = 20;
const CHEVRON_SIZE = 16;

/** Read-only boxed input that looks like a `TextField` and opens a picker. */
export interface SelectFieldProps {
  /** Leading icon, decorative only. */
  icon: SymbolViewProps["name"];
  /** Shown above the box and used as the row's accessibility label. */
  label: string;
  /** Keeps `label` for accessibility but doesn't render it. */
  hideLabel?: boolean;
  placeholder: string;
  value: string | null;
  onPress: () => void;
  disabled?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  icon,
  label,
  hideLabel = false,
  placeholder,
  value,
  onPress,
  disabled = false,
}) => {
  const { colors } = useColorScheme();

  return (
    <View className={cn("gap-1.5", disabled && "opacity-50")}>
      {hideLabel ? null : (
        <Text
          variant="label"
          tone="inputLabel"
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          {label}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value ?? placeholder }}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        className="h-14 flex-row items-center gap-3 rounded-[14px] border border-input-border bg-input-bg px-4 active:opacity-60"
        style={styles.box}
      >
        <SymbolView
          name={icon}
          size={ICON_SIZE}
          tintColor={colors["input-icon-prefix"]}
        />
        <Text
          numberOfLines={1}
          className={cn(
            "flex-1",
            value ? "text-input-text" : "text-input-placeholder",
          )}
        >
          {value ?? placeholder}
        </Text>
        <SymbolView
          name={{ ios: "chevron.down", android: "keyboard_arrow_down" }}
          size={CHEVRON_SIZE}
          tintColor={colors["input-icon-suffix"]}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  box: { borderCurve: "continuous" },
});

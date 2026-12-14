import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable, StyleSheet, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "./Text";

const ICON_SIZE = 22;
const CHEVRON_SIZE = 16;

/** Read-only row that looks like a `TextField` and opens a picker on press. */
export interface SelectFieldProps {
  /** Leading icon, decorative only (primary tint). */
  icon: SymbolViewProps["name"];
  /** Not rendered; used as the row's accessibility label. */
  label: string;
  placeholder: string;
  value: string | null;
  onPress: () => void;
  disabled?: boolean;
  /** Inset hairline under the row, for grouping fields in an `AppCard`. */
  showDivider?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  icon,
  label,
  placeholder,
  value,
  onPress,
  disabled = false,
  showDivider = false,
}) => {
  const { colors } = useColorScheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text: value ?? placeholder }}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "flex-row items-center gap-4 active:opacity-60",
        disabled && "opacity-50",
      )}
    >
      <SymbolView name={icon} size={ICON_SIZE} tintColor={colors.primary} />
      <View
        className={cn(
          "min-h-14 flex-1 flex-row items-center gap-4 py-2",
          showDivider && "border-separator",
        )}
        style={showDivider ? styles.divider : undefined}
      >
        <Text
          tone={value ? "default" : "tertiary"}
          numberOfLines={1}
          className="flex-1"
        >
          {value ?? placeholder}
        </Text>
        <SymbolView
          name={{ ios: "chevron.down", android: "keyboard_arrow_down" }}
          size={CHEVRON_SIZE}
          tintColor={colors["foreground-secondary"]}
        />
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  divider: { borderBottomWidth: StyleSheet.hairlineWidth },
});

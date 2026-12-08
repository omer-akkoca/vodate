import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "./Text";

/** Read-only field that looks like a text input and opens a picker on press. */
export interface SelectFieldProps {
  label: string;
  placeholder: string;
  value: string | null;
  onPress: () => void;
  disabled?: boolean;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  placeholder,
  value,
  onPress,
  disabled = false,
}) => {
  const { colors } = useColorScheme();

  return (
    <View className="gap-1.5">
      <Text variant="label">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value ?? placeholder }}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onPress}
        className={cn(
          "h-12 flex-row items-center justify-between rounded-xl border border-input-border bg-input px-4 active:opacity-70",
          disabled && "opacity-50",
        )}
      >
        <Text tone={value ? "default" : "tertiary"} numberOfLines={1}>
          {value ?? placeholder}
        </Text>
        <SymbolView
          name={{ ios: "chevron.down", android: "keyboard_arrow_down" }}
          size={16}
          tintColor={colors["input-placeholder"]}
        />
      </Pressable>
    </View>
  );
};

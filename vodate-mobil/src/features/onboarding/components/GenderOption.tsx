import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

interface GenderOptionProps {
  label: string;
  icon: SymbolViewProps["name"];
  selected: boolean;
  onPress: () => void;
}

/** Round option with the gender icon and name inside; primary when selected. */
export const GenderOption = ({
  label,
  icon,
  selected,
  onPress,
}: GenderOptionProps) => {
  const { colors } = useColorScheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      className={cn(
        "size-36 items-center justify-center gap-2 rounded-full active:opacity-80",
        selected ? "bg-primary" : "border-2 border-border bg-background",
      )}
    >
      <SymbolView
        name={icon}
        size={48}
        tintColor={selected ? colors["primary-foreground"] : colors.foreground}
      />
      <Text variant="button" tone={selected ? "onPrimary" : "default"}>
        {label}
      </Text>
    </Pressable>
  );
};

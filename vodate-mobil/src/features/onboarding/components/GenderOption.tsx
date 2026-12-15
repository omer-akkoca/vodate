import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { Pressable } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { AppCard, Text } from "@src/shared/ui";

interface GenderOptionProps {
  label: string;
  icon: SymbolViewProps["name"];
  selected: boolean;
  onPress: () => void;
}

export const GenderOption: React.FC<GenderOptionProps> = ({
  label,
  icon,
  selected,
  onPress,
}) => {
  const { colors } = useColorScheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={onPress}
      className="rounded-full active:opacity-80"
    >
      <AppCard
        className={cn(
          "size-36 items-center justify-center gap-2 rounded-full border-2 p-0",
          selected ? "border-primary bg-primary" : "border-border",
        )}
      >
        <SymbolView
          name={icon}
          size={48}
          tintColor={
            selected ? colors["primary-foreground"] : colors.foreground
          }
        />
        <Text variant="button" tone={selected ? "onPrimary" : "default"}>
          {label}
        </Text>
      </AppCard>
    </Pressable>
  );
};

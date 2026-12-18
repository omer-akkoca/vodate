import type { SymbolViewProps } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, StyleSheet } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text, Toggle } from "@src/shared/ui";

interface BaseProps {
  icon: SymbolViewProps["name"];
  label: string;
  showDivider?: boolean;
  /** Destructive action (e.g. sign out): icon and label in `danger`. */
  destructive?: boolean;
  testID?: string;
}

/** Opens something: chevron (or a spinner while loading) on the right. */
interface LinkProps extends BaseProps {
  onPress: () => void;
  loading?: boolean;
  toggle?: never;
}

/** On/off setting: a toggle on the right; tapping the row flips it too. */
interface ToggleRowProps extends BaseProps {
  toggle: {
    value: boolean;
    onValueChange: (value: boolean) => void;
    /** E.g. while the saved value is still loading. */
    disabled?: boolean;
  };
  onPress?: never;
  loading?: never;
}

export type ProfileMenuItemProps = LinkProps | ToggleRowProps;

const ICON_SIZE = 22;
const CHEVRON_SIZE = 16;

export const ProfileMenuItem = ({
  icon,
  label,
  onPress,
  loading = false,
  toggle,
  showDivider = false,
  destructive = false,
  testID,
}: ProfileMenuItemProps) => {
  const { colors } = useColorScheme();

  const trailing = toggle ? (
    <Toggle
      value={toggle.value}
      onValueChange={toggle.onValueChange}
      disabled={toggle.disabled}
      accessibilityLabel={label}
    />
  ) : loading ? (
    <ActivityIndicator
      size="small"
      color={destructive ? colors.danger : colors.primary}
    />
  ) : (
    <SymbolView
      name={{ ios: "chevron.right", android: "chevron_right" }}
      size={CHEVRON_SIZE}
      tintColor={colors["foreground-secondary"]}
    />
  );

  return (
    <Pressable
      accessibilityRole={toggle ? "switch" : "button"}
      accessibilityLabel={label}
      accessibilityState={
        toggle
          ? { checked: toggle.value, disabled: toggle.disabled }
          : { busy: loading, disabled: loading }
      }
      disabled={loading || toggle?.disabled}
      onPress={toggle ? () => toggle.onValueChange(!toggle.value) : onPress}
      testID={testID}
      // Divider spans the card's full content width (inside its padding).
      className={cn(
        "min-h-14 flex-row items-center gap-4 py-2 active:opacity-60",
        showDivider && "border-separator",
      )}
      style={showDivider ? styles.divider : undefined}
    >
      <SymbolView
        name={icon}
        size={ICON_SIZE}
        tintColor={destructive ? colors.danger : colors.primary}
      />
      <Text tone={destructive ? "danger" : "default"} className="flex-1">
        {label}
      </Text>
      {trailing}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  divider: { borderBottomWidth: StyleSheet.hairlineWidth },
});

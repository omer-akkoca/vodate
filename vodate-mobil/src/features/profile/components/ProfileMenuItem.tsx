import type { SymbolViewProps } from "expo-symbols";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Text, Toggle } from "@src/shared/ui";

interface BaseProps {
  icon: SymbolViewProps["name"];
  label: string;
  showDivider?: boolean;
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
  toggle: { value: boolean; onValueChange: (value: boolean) => void };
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
  testID,
}: ProfileMenuItemProps) => {
  const { colors } = useColorScheme();

  const trailing = toggle ? (
    <Toggle
      value={toggle.value}
      onValueChange={toggle.onValueChange}
      accessibilityLabel={label}
    />
  ) : loading ? (
    <ActivityIndicator size="small" color={colors.primary} />
  ) : (
    <SymbolView
      name={{ ios: "chevron.right", android: "chevron_right" }}
      size={CHEVRON_SIZE}
      tintColor={colors["foreground-tertiary"]}
    />
  );

  return (
    <Pressable
      accessibilityRole={toggle ? "switch" : "button"}
      accessibilityLabel={label}
      accessibilityState={
        toggle
          ? { checked: toggle.value }
          : { busy: loading, disabled: loading }
      }
      disabled={loading}
      onPress={toggle ? () => toggle.onValueChange(!toggle.value) : onPress}
      testID={testID}
      className="flex-row items-center gap-4 active:opacity-60"
    >
      <SymbolView name={icon} size={ICON_SIZE} tintColor={colors.primary} />
      {/* Divider spans from the label's left edge to under the trailing control (iOS inset separator). */}
      <View
        className={cn(
          "min-h-14 flex-1 flex-row items-center gap-4 py-2",
          showDivider && "border-separator",
        )}
        style={showDivider ? styles.divider : undefined}
      >
        <Text className="flex-1">{label}</Text>
        {trailing}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  divider: { borderBottomWidth: StyleSheet.hairlineWidth },
});

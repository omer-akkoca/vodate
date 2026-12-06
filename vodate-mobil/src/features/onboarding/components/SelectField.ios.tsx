import { Host, Picker, Text as SwiftText } from "@expo/ui/swift-ui";
import {
  disabled as disabledModifier,
  labelsHidden,
  pickerStyle,
  tag,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import type { SelectFieldProps } from "./SelectField.types";

// Tag of the placeholder row; real ids are positive.
const NONE = 0;

/** Native SwiftUI menu picker inside a field-shaped container. */
export const SelectField = ({
  label,
  placeholder,
  options,
  selectedId,
  onChange,
  disabled = false,
}: SelectFieldProps) => {
  const { scheme, colors } = useColorScheme();

  return (
    <View className="gap-1.5">
      <Text variant="label">{label}</Text>
      <View
        className="h-12 justify-center rounded-xl border border-input-border bg-input px-1"
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        <Host matchContents colorScheme={scheme}>
          <Picker<number>
            selection={selectedId ?? NONE}
            onSelectionChange={(id) => {
              if (id !== NONE) onChange(id);
            }}
            modifiers={[
              pickerStyle("menu"),
              labelsHidden(),
              tint(colors.foreground),
              disabledModifier(disabled),
            ]}
          >
            {selectedId === null ? (
              <SwiftText modifiers={[tag(NONE)]}>{placeholder}</SwiftText>
            ) : null}
            {options.map((option) => (
              <SwiftText key={option.id} modifiers={[tag(option.id)]}>
                {option.name}
              </SwiftText>
            ))}
          </Picker>
        </Host>
      </View>
    </View>
  );
};

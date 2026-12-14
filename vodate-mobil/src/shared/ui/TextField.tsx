import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useRef, type ComponentRef } from "react";
import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

import { Text } from "./Text";

const ICON_SIZE = 22;
const SUFFIX_ICON_SIZE = 20;

/** Trailing action (e.g. show/hide password); always pressable. */
export interface TextFieldSuffix {
  icon: SymbolViewProps["name"];
  onPress: () => void;
  accessibilityLabel: string;
}

export interface TextFieldProps<TValues extends FieldValues> extends Omit<
  TextInputProps,
  "value" | "defaultValue" | "onChangeText" | "onBlur" | "className"
> {
  control: Control<TValues>;
  name: FieldPathByValue<TValues, string>;
  /** Leading icon, decorative only (primary tint). */
  icon?: SymbolViewProps["name"];
  /** Not rendered; used as the input's accessibility label. */
  label?: string;
  formatError?: (message: string) => string | undefined;
  suffix?: TextFieldSuffix;
  /** Inset hairline under the row, for grouping fields in an `AppCard`. */
  showDivider?: boolean;
  className?: string;
  inputClassName?: string;
}

/** A form row for use inside `AppCard`: icon, input and an optional action. */
export function TextField<TValues extends FieldValues>({
  control,
  name,
  icon,
  label,
  formatError,
  suffix,
  showDivider = false,
  className,
  inputClassName,
  editable,
  ...inputProps
}: TextFieldProps<TValues>) {
  const { colors } = useColorScheme();
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState, formState }) => {
        const message = fieldState.error?.message;
        const error = message
          ? formatError
            ? formatError(message)
            : message
          : undefined;
        const isEditable = editable ?? !formState.isSubmitting;

        return (
          <Pressable
            accessible={false}
            disabled={!isEditable}
            onPress={() => inputRef.current?.focus()}
            className={cn(
              "flex-row items-center gap-4",
              !isEditable && "opacity-50",
              className,
            )}
          >
            {icon ? (
              <SymbolView
                name={icon}
                size={ICON_SIZE}
                tintColor={colors.primary}
              />
            ) : null}
            {/* Divider starts at the input's left edge (iOS inset separator). */}
            <View
              className={cn(
                "min-h-14 flex-1 justify-center gap-1 py-2",
                showDivider && "border-separator",
              )}
              style={showDivider ? styles.divider : undefined}
            >
              <View className="flex-row items-center gap-4">
                <TextInput
                  ref={(node) => {
                    inputRef.current = node;
                    field.ref(node);
                  }}
                  value={typeof field.value === "string" ? field.value : ""}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  editable={isEditable}
                  accessibilityLabel={label}
                  placeholderTextColor={colors["input-placeholder"]}
                  cursorColor={colors.primary}
                  selectionColor={colors.primary}
                  selectionHandleColor={colors.primary}
                  className={cn(
                    "m-0 h-10 flex-1 p-0 font-sans text-[16px] text-foreground",
                    inputClassName,
                  )}
                  {...inputProps}
                  style={[
                    { includeFontPadding: false, textAlignVertical: "center" },
                    inputProps.style,
                  ]}
                />
                {suffix ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={suffix.accessibilityLabel}
                    disabled={!isEditable}
                    hitSlop={8}
                    onPress={suffix.onPress}
                    className="active:opacity-60"
                  >
                    <SymbolView
                      name={suffix.icon}
                      size={SUFFIX_ICON_SIZE}
                      tintColor={colors["foreground-secondary"]}
                    />
                  </Pressable>
                ) : null}
              </View>
              {error ? (
                <Text variant="caption" tone="danger">
                  {error}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  divider: { borderBottomWidth: StyleSheet.hairlineWidth },
});

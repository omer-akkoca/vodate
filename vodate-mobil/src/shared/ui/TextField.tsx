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

const ICON_SIZE = 20;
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
  /** Leading icon, decorative only. */
  icon?: SymbolViewProps["name"];
  /** Shown above the box and used as the input's accessibility label. */
  label?: string;
  /** Keeps `label` for accessibility but doesn't render it (e.g. search). */
  hideLabel?: boolean;
  formatError?: (message: string) => string | undefined;
  suffix?: TextFieldSuffix;
  className?: string;
  inputClassName?: string;
}

/** A boxed form input: optional label, icon, input, action and error. */
export function TextField<TValues extends FieldValues>({
  control,
  name,
  icon,
  label,
  hideLabel = false,
  formatError,
  suffix,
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
          <View
            className={cn("gap-1.5", !isEditable && "opacity-50", className)}
          >
            {label && !hideLabel ? (
              <Text
                variant="label"
                tone="inputLabel"
                importantForAccessibility="no"
                accessibilityElementsHidden
                className="ml-1"
              >
                {label}
              </Text>
            ) : null}
            <Pressable
              accessible={false}
              disabled={!isEditable}
              onPress={() => inputRef.current?.focus()}
              className={cn(
                "flex-row items-center gap-3 rounded-[14px] border bg-input-bg px-4",
                // Multiline boxes grow with the text, then scroll.
                inputProps.multiline ? "max-h-32 min-h-14 py-2" : "h-14",
                error ? "border-danger" : "border-input-border",
              )}
              style={styles.box}
            >
              {icon ? (
                <SymbolView
                  name={icon}
                  size={ICON_SIZE}
                  tintColor={colors["input-icon-prefix"]}
                />
              ) : null}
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
                  "m-0 flex-1 p-0 font-sans text-[16px] text-input-text",
                  inputProps.multiline ? "max-h-28" : "h-10",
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
                    tintColor={colors["input-icon-suffix"]}
                  />
                </Pressable>
              ) : null}
            </Pressable>
            {error ? (
              <Text variant="caption" tone="danger">
                {error}
              </Text>
            ) : null}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  box: { borderCurve: "continuous" },
});

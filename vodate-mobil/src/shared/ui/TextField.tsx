import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import { useRef, useState, type ComponentRef } from "react";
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
import { getPillInputHeight } from "@src/shared/lib/getPillInputHeight";

import { Text } from "./Text";

const ICON_SIZE = 20;
const SUFFIX_ICON_SIZE = 20;

const PILL_MIN_HEIGHT = 44;
const PILL_LINE_HEIGHT = 22;
const PILL_MAX_LINES = 4;

const HAS_LIQUID_GLASS = isLiquidGlassAvailable();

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
  /** "pill": rounded box (glass where available) that grows up to 4 lines. */
  variant?: "boxed" | "pill";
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
  variant = "boxed",
  className,
  inputClassName,
  editable,
  ...inputProps
}: TextFieldProps<TValues>) {
  const { scheme, colors } = useColorScheme();
  const isPill = variant === "pill";
  const hasGlass = isPill && HAS_LIQUID_GLASS;
  const inputRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  const sizesItself = isPill && inputProps.multiline === true;
  const [contentHeight, setContentHeight] = useState<number | null>(null);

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
        const value = typeof field.value === "string" ? field.value : "";
        const boxClassName = cn(
          "flex-row items-center gap-3 rounded-[14px] border bg-input-bg px-4",
          // Multiline boxes grow with the text, then scroll.
          inputProps.multiline ? "max-h-32 min-h-14 py-2" : "h-14",
          error ? "border-danger" : "border-input-border",
        );
        const input = (
          <TextInput
            ref={(node) => {
              inputRef.current = node;
              field.ref(node);
            }}
            value={value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            editable={isEditable}
            accessibilityLabel={label}
            placeholderTextColor={colors["input-placeholder"]}
            cursorColor={colors.primary}
            selectionColor={colors.primary}
            selectionHandleColor={colors.primary}
            className={cn(
              "m-0 p-0 font-sans text-[16px] text-input-text",
              sizesItself ? "w-full" : "flex-1",
              !isPill && (inputProps.multiline ? "max-h-28" : "h-10"),
              inputClassName,
            )}
            {...inputProps}
            style={[
              { includeFontPadding: false, textAlignVertical: "center" },
              isPill && styles.pillInput,
              sizesItself && {
                height: getPillInputHeight(
                  value,
                  contentHeight,
                  PILL_LINE_HEIGHT,
                  PILL_MAX_LINES,
                ),
              },
              inputProps.style,
            ]}
          />
        );
        const content = (
          <>
            {icon ? (
              <SymbolView
                name={icon}
                size={ICON_SIZE}
                tintColor={colors["input-icon-prefix"]}
              />
            ) : null}
            {sizesItself ? (
              <View className="flex-1">
                <Text
                  aria-hidden
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  pointerEvents="none"
                  onLayout={(event) =>
                    setContentHeight(event.nativeEvent.layout.height)
                  }
                  className="absolute left-0 right-0 top-0 text-[16px] opacity-0"
                  style={styles.pillMirror}
                >
                  {/* A trailing newline only adds a line when text follows it. */}
                  {`${value}\u200B`}
                </Text>
                {input}
              </View>
            ) : (
              input
            )}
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
          </>
        );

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
              className={isPill ? undefined : boxClassName}
              style={isPill ? undefined : styles.box}
            >
              {hasGlass ? (
                <GlassView
                  isInteractive
                  glassEffectStyle="regular"
                  colorScheme={scheme}
                  style={[styles.pill, styles.glassRow]}
                >
                  {content}
                </GlassView>
              ) : isPill ? (
                <View
                  className={cn(
                    "flex-row items-center gap-3 border bg-app-card px-4 py-2.5 shadow-sm",
                    error ? "border-danger" : "border-border",
                  )}
                  style={styles.pill}
                >
                  {content}
                </View>
              ) : (
                content
              )}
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
  pill: {
    minHeight: PILL_MIN_HEIGHT,
    borderRadius: PILL_MIN_HEIGHT / 2,
    borderCurve: "continuous",
  },
  glassRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  // Grows with the text up to PILL_MAX_LINES, then scrolls.
  pillInput: {
    lineHeight: PILL_LINE_HEIGHT,
    maxHeight: PILL_LINE_HEIGHT * PILL_MAX_LINES,
  },
  pillMirror: { lineHeight: PILL_LINE_HEIGHT },
});

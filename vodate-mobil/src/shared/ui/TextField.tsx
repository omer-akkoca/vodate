import { useRef, type ComponentRef, type ReactNode } from "react";
import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";
import { Pressable, TextInput, View, type TextInputProps } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

import { Text } from "./Text";

type SuffixProps =
  | {
      suffix?: ReactNode;
      onSuffixPress?: undefined;
      suffixAccessibilityLabel?: undefined;
    }
  | {
      suffix: ReactNode;
      onSuffixPress: () => void;
      suffixAccessibilityLabel: string;
    };

interface BaseTextFieldProps<TValues extends FieldValues> extends Omit<
  TextInputProps,
  "value" | "defaultValue" | "onChangeText" | "onBlur" | "className"
> {
  control: Control<TValues>;
  name: FieldPathByValue<TValues, string>;
  label?: string;
  formatError?: (message: string) => string | undefined;
  prefix?: ReactNode;
  className?: string;
  inputClassName?: string;
}

export type TextFieldProps<TValues extends FieldValues> =
  BaseTextFieldProps<TValues> & SuffixProps;

export function TextField<TValues extends FieldValues>({
  control,
  name,
  label,
  formatError,
  prefix,
  suffix,
  onSuffixPress,
  suffixAccessibilityLabel,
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
          <View className="gap-1.5">
            {label ? <Text variant="label">{label}</Text> : null}
            <Pressable
              accessible={false}
              disabled={!isEditable}
              onPress={() => inputRef.current?.focus()}
              className={cn(
                "h-12 flex-row items-center gap-2 rounded-xl border border-input-border bg-input px-4",
                error && "border-danger",
                !isEditable && "opacity-50",
                className,
              )}
            >
              {prefix ? <View>{prefix}</View> : null}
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
                  "m-0 h-full flex-1 p-0 font-sans text-[16px] text-foreground",
                  inputClassName,
                )}
                {...inputProps}
                style={[
                  { includeFontPadding: false, textAlignVertical: "center" },
                  inputProps.style,
                ]}
              />
              {suffix ? (
                onSuffixPress ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={suffixAccessibilityLabel}
                    disabled={!isEditable}
                    hitSlop={8}
                    onPress={onSuffixPress}
                    className="active:opacity-60"
                  >
                    {suffix}
                  </Pressable>
                ) : (
                  <View>{suffix}</View>
                )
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

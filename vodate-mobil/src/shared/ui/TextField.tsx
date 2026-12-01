import { TextInput, View, type TextInputProps } from "react-native";
import {
  Controller,
  type Control,
  type FieldPathByValue,
  type FieldValues,
} from "react-hook-form";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";

import { Text } from "./Text";

export interface TextFieldProps<TValues extends FieldValues>
  extends Omit<
    TextInputProps,
    "value" | "defaultValue" | "onChangeText" | "onBlur" | "className"
  > {
  /** react-hook-form control of the owning form. */
  control: Control<TValues>;
  /** A string field of the form. */
  name: FieldPathByValue<TValues, string>;
  /** Already translated label. */
  label: string;
  /**
   * Turns the field's error message into display text. Schemas use i18n keys
   * as messages and this component knows nothing about i18n, so callers pass
   * a translator here. Without it the raw message is shown.
   */
  formatError?: (message: string) => string | undefined;
  className?: string;
}

/** Text input bound to a react-hook-form field. Every app input goes through this. */
export function TextField<TValues extends FieldValues>({
  control,
  name,
  label,
  formatError,
  className,
  editable,
  ...inputProps
}: TextFieldProps<TValues>) {
  const { colors } = useColorScheme();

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

        return (
          <View className="gap-1.5">
            <Text variant="label">{label}</Text>
            <TextInput
              ref={field.ref}
              value={typeof field.value === "string" ? field.value : ""}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              editable={editable ?? !formState.isSubmitting}
              accessibilityLabel={label}
              placeholderTextColor={colors.muted}
              className={cn(
                "h-12 rounded-xl border border-border bg-surface px-4 text-base text-foreground",
                error && "border-danger",
                className,
              )}
              {...inputProps}
            />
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

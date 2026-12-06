import { DateTimePicker, Host } from "@expo/ui/jetpack-compose";

import { useColorScheme } from "@src/core/theme";

import { fromIsoDate, toIsoDate } from "../lib/birthDate";
import { BirthDatePickerProps } from "../types";

export const BirthDatePicker = ({
  value,
  minDate,
  maxDate,
  onChange,
}: BirthDatePickerProps) => {
  const { scheme, colors } = useColorScheme();

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={scheme}
      style={{ width: "100%" }}
    >
      <DateTimePicker
        initialDate={value}
        displayedComponents="date"
        variant="picker"
        color={colors.primary}
        selectableDates={{
          start: fromIsoDate(minDate, "utc"),
          end: fromIsoDate(maxDate, "utc"),
        }}
        onDateSelected={(date) => {
          if (date) onChange(toIsoDate(date, "utc"));
        }}
      />
    </Host>
  );
};

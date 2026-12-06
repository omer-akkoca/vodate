import { DatePicker, Host } from "@expo/ui/swift-ui";
import {
  datePickerStyle,
  environment,
  labelsHidden,
  tint,
} from "@expo/ui/swift-ui/modifiers";
import { useTranslation } from "react-i18next";

import { useColorScheme } from "@src/core/theme";

import { fromIsoDate, toIsoDate } from "../lib/birthDate";
import type { BirthDatePickerProps } from "../types";

/** Native SwiftUI wheel date picker; month names follow the app language. */
export const BirthDatePicker = ({
  value,
  minDate,
  maxDate,
  onChange,
}: BirthDatePickerProps) => {
  const { i18n } = useTranslation();
  const { scheme, colors } = useColorScheme();

  return (
    <Host matchContents colorScheme={scheme}>
      <DatePicker
        selection={fromIsoDate(value, "local")}
        range={{
          start: fromIsoDate(minDate, "local"),
          end: fromIsoDate(maxDate, "local"),
        }}
        displayedComponents={["date"]}
        onDateChange={(date) => onChange(toIsoDate(date, "local"))}
        modifiers={[
          datePickerStyle("wheel"),
          labelsHidden(),
          tint(colors.primary),
          environment({ key: "locale", value: i18n.language }),
        ]}
      />
    </Host>
  );
};

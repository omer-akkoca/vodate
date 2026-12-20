import type { SymbolViewProps } from "expo-symbols";

import { useSelectSheetOpener } from "@src/shared/hooks/useSelectSheetOpener";
import type { SelectOption } from "@src/shared/lib/selectSheetStore";

import { SelectField } from "./SelectField";

/**
 * A `SelectField` that opens the native `/select-sheet` form sheet. The sheet
 * reads this field's props, so a list that loads while it's open shows up.
 */
export interface SelectSheetFieldProps {
  icon: SymbolViewProps["name"];
  label: string;
  placeholder: string;
  sheetTitle: string;
  items: readonly SelectOption[];
  isLoading: boolean;
  /** Shows a search box above the list (e.g. 81 provinces). Default `false`. */
  searchable?: boolean;
  value: number | null;
  onChange: (id: number) => void;
  disabled?: boolean;
  hideLabel?: boolean;
}

export const SelectSheetField: React.FC<SelectSheetFieldProps> = ({
  label,
  placeholder,
  sheetTitle,
  items,
  isLoading,
  searchable = false,
  value,
  onChange,
  disabled = false,
  icon,
  hideLabel = false,
}) => {
  const sheet = useSelectSheetOpener({
    title: sheetTitle,
    items,
    isLoading,
    searchable,
    value,
    onChange,
  });

  return (
    <SelectField
      icon={icon}
      label={label}
      placeholder={placeholder}
      value={items.find((item) => item.id === value)?.name ?? null}
      onPress={sheet.open}
      disabled={disabled}
      hideLabel={hideLabel}
    />
  );
};

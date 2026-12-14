import { router } from "expo-router";
import type { SymbolViewProps } from "expo-symbols";
import { useEffect, useId } from "react";

import {
  removeSelectSheetRequest,
  setSelectSheetRequest,
  type SelectOption,
} from "@src/shared/lib/selectSheetStore";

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
  showDivider?: boolean;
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
  showDivider = false,
}) => {
  const id = useId();

  useEffect(() => {
    setSelectSheetRequest(id, {
      title: sheetTitle,
      items,
      isLoading,
      searchable,
      value,
      onChange,
    });
  }, [id, sheetTitle, items, isLoading, searchable, value, onChange]);

  useEffect(() => () => removeSelectSheetRequest(id), [id]);

  return (
    <SelectField
      icon={icon}
      label={label}
      placeholder={placeholder}
      value={items.find((item) => item.id === value)?.name ?? null}
      onPress={() => router.push({ pathname: "/select-sheet", params: { id } })}
      disabled={disabled}
      showDivider={showDivider}
    />
  );
};

import {
  DropdownMenuItem,
  ExposedDropdownMenu,
  ExposedDropdownMenuBox,
  Host,
  Text as ComposeText,
  TextField,
  useNativeState,
} from "@expo/ui/jetpack-compose";
import { fillMaxWidth, menuAnchor } from "@expo/ui/jetpack-compose/modifiers";
import { useEffect, useState } from "react";

import { useColorScheme } from "@src/core/theme";

import type { SelectFieldProps } from "./SelectField.types";

/**
 * Native Material 3 exposed dropdown (Android). iOS uses
 * `SelectField.ios.tsx`.
 */
export const SelectField = ({
  label,
  placeholder,
  options,
  selectedId,
  onChange,
  disabled = false,
}: SelectFieldProps) => {
  const { scheme } = useColorScheme();
  const [expanded, setExpanded] = useState(false);
  const selectedName =
    options.find((option) => option.id === selectedId)?.name ?? "";
  const value = useNativeState(selectedName);

  useEffect(() => {
    value.set(selectedName);
  }, [value, selectedName]);

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={scheme}
      style={{ width: "100%" }}
    >
      <ExposedDropdownMenuBox
        expanded={expanded && !disabled}
        onExpandedChange={(next) => setExpanded(next && !disabled)}
      >
        <TextField
          value={value}
          readOnly
          singleLine
          enabled={!disabled}
          modifiers={[
            menuAnchor("primaryNotEditable", !disabled),
            fillMaxWidth(),
          ]}
        >
          <TextField.Label>
            <ComposeText>{label}</ComposeText>
          </TextField.Label>
          <TextField.Placeholder>
            <ComposeText>{placeholder}</ComposeText>
          </TextField.Placeholder>
        </TextField>
        <ExposedDropdownMenu
          expanded={expanded && !disabled}
          onDismissRequest={() => setExpanded(false)}
        >
          {options.map((option) => (
            <DropdownMenuItem
              key={option.id}
              onClick={() => {
                onChange(option.id);
                setExpanded(false);
              }}
            >
              <DropdownMenuItem.Text>
                <ComposeText>{option.name}</ComposeText>
              </DropdownMenuItem.Text>
            </DropdownMenuItem>
          ))}
        </ExposedDropdownMenu>
      </ExposedDropdownMenuBox>
    </Host>
  );
};

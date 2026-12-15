import { View } from "react-native";

import { type SelectOption, SelectSheetField, Text } from "@src/shared/ui";

interface ProvincePickerProps {
  hint: string;
  label: string;
  placeholder: string;
  sheetTitle: string;
  items: readonly SelectOption[];
  isLoading: boolean;
  value: number | null;
  onChange: (id: number) => void;
  disabled: boolean;
}

/** Province list shown when the location can't be used (outside Turkey). */
export const ProvincePicker: React.FC<ProvincePickerProps> = ({
  hint,
  ...field
}) => (
  <View className="w-full gap-4 px-6">
    <Text align="center">{hint}</Text>
    <View className="gap-4">
      <SelectSheetField
        icon={{ ios: "mappin.and.ellipse", android: "location_on" }}
        searchable
        {...field}
      />
    </View>
  </View>
);

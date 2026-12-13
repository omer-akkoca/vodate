import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

import { ALL_GENDERS } from "../lib/matchFilters";
import type { Gender } from "../types";

interface GenderChipsProps {
  selected: readonly Gender[];
  onToggle: (gender: Gender) => void;
}

/** Multi-select; the last selected chip can't be turned off. */
export const GenderChips = ({ selected, onToggle }: GenderChipsProps) => {
  const { t } = useTranslation();

  return (
    <View className="flex-row flex-wrap gap-2">
      {ALL_GENDERS.map((gender) => {
        const isSelected = selected.includes(gender);
        const isLocked = isSelected && selected.length === 1;
        return (
          <Pressable
            key={gender}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: isSelected, disabled: isLocked }}
            disabled={isLocked}
            onPress={() => onToggle(gender)}
            className={cn(
              "rounded-full border-[1.5px] px-4 py-2 active:opacity-80",
              isSelected ? "border-primary bg-primary" : "border-border",
            )}
          >
            <Text variant="label" tone={isSelected ? "onPrimary" : "default"}>
              {t(`home.matches.genders.${gender}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

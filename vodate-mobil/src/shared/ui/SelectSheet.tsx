import { FlashList } from "@shopify/flash-list";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { useSelectSheet } from "@src/shared/hooks/useSelectSheet";
import { cn } from "@src/shared/lib/cn";
import type { SelectOption } from "@src/shared/lib/selectSheetStore";

import { Button } from "./Button";
import { StickyFooter } from "./StickyFooter";
import { Text } from "./Text";
import { TextField } from "./TextField";

export interface SelectSheetLabels {
  search: string;
  save: string;
  empty: string;
}

/**
 * Searchable single-choice list. Nothing is chosen until "Save"; closing the
 * sheet after `onSave` is the caller's job.
 */
export interface SelectSheetProps {
  title: string;
  items: readonly SelectOption[];
  isLoading: boolean;
  /** Shows a search box above the list. Default `false`. */
  searchable?: boolean;
  /**
   * Sizes to its content instead of filling the sheet: rows are laid out
   * without a scrolling list. Only for short lists. Default `false`.
   */
  fitContent?: boolean;
  initialId: number | null;
  labels: SelectSheetLabels;
  onSave: (id: number) => void;
}

export const SelectSheet: React.FC<SelectSheetProps> = ({
  title,
  items,
  isLoading,
  searchable = false,
  fitContent = false,
  initialId,
  labels,
  onSave,
}) => {
  const { colors } = useColorScheme();
  const sheet = useSelectSheet(items, initialId);

  const save = () => {
    if (sheet.selectedId === null) return;
    onSave(sheet.selectedId);
  };

  return (
    <View className={cn("bg-background", !fitContent && "flex-1")}>
      <View className="gap-4 px-6 pt-6 pb-2">
        <Text variant="heading">{title}</Text>
        {searchable ? (
          <View className="gap-4">
            <TextField
              control={sheet.control}
              name="query"
              icon={{ ios: "magnifyingglass", android: "search" }}
              label={labels.search}
              hideLabel
              placeholder={labels.search}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
            />
          </View>
        ) : null}
      </View>

      {isLoading ? (
        <ActivityIndicator className="mt-6" color={colors.primary} />
      ) : fitContent ? (
        <View className="pb-4">
          {sheet.items.map((item) => (
            <SelectSheetRow
              key={item.id}
              item={item}
              selected={item.id === sheet.selectedId}
              onPress={() => sheet.select(item.id)}
            />
          ))}
        </View>
      ) : (
        <FlashList
          data={sheet.items}
          nestedScrollEnabled
          keyExtractor={(item) => String(item.id)}
          extraData={sheet.selectedId}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListEmptyComponent={
            <Text tone="secondary" align="center" className="mt-6">
              {labels.empty}
            </Text>
          }
          renderItem={({ item }) => (
            <SelectSheetRow
              item={item}
              selected={item.id === sheet.selectedId}
              onPress={() => sheet.select(item.id)}
            />
          )}
        />
      )}

      <StickyFooter atBottomEdge={!fitContent}>
        <Button
          label={labels.save}
          onPress={save}
          disabled={sheet.selectedId === null}
        />
      </StickyFooter>
    </View>
  );
};

interface SelectSheetRowProps {
  item: SelectOption;
  selected: boolean;
  onPress: () => void;
}

const SelectSheetRow: React.FC<SelectSheetRowProps> = ({
  item,
  selected,
  onPress,
}) => {
  const { colors } = useColorScheme();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={cn(
        "mx-4 h-12 flex-row items-center justify-between rounded-xl border-2 px-2 active:opacity-60",
        selected ? "border-primary" : "border-transparent",
      )}
    >
      <Text
        tone={selected ? "primary" : "default"}
        className={selected ? "font-medium" : undefined}
      >
        {item.name}
      </Text>
      {selected ? (
        <SymbolView
          name={{ ios: "checkmark", android: "check" }}
          size={18}
          tintColor={colors.primary}
        />
      ) : null}
    </Pressable>
  );
};

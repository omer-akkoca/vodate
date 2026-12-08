import { FlashList } from "@shopify/flash-list";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { useSelectSheet } from "@src/shared/hooks/useSelectSheet";
import type { SelectOption } from "@src/shared/lib/selectSheetStore";

import { Button } from "./Button";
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
  initialId: number | null;
  labels: SelectSheetLabels;
  onSave: (id: number) => void;
}

export const SelectSheet: React.FC<SelectSheetProps> = ({
  title,
  items,
  isLoading,
  searchable = false,
  initialId,
  labels,
  onSave,
}) => {
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const sheet = useSelectSheet(items, initialId);

  const save = () => {
    if (sheet.selectedId === null) return;
    onSave(sheet.selectedId);
  };

  return (
    <View className="flex-1 bg-background">
      <View className="gap-4 px-6 pt-6 pb-2">
        <Text variant="heading">{title}</Text>
        {searchable ? (
          <TextField
            control={sheet.control}
            name="query"
            placeholder={labels.search}
            accessibilityLabel={labels.search}
            autoCorrect={false}
            autoCapitalize="none"
            returnKeyType="search"
            prefix={
              <SymbolView
                name={{ ios: "magnifyingglass", android: "search" }}
                size={18}
                tintColor={colors["input-placeholder"]}
              />
            }
          />
        ) : null}
      </View>

      {isLoading ? (
        <ActivityIndicator className="mt-6" color={colors.primary} />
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
          renderItem={({ item }) => {
            const selected = item.id === sheet.selectedId;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => sheet.select(item.id)}
                className="h-12 flex-row items-center justify-between px-6 active:opacity-60"
              >
                <Text tone={selected ? "primary" : "default"}>{item.name}</Text>
                {selected ? (
                  <SymbolView
                    name={{ ios: "checkmark", android: "check" }}
                    size={18}
                    tintColor={colors.primary}
                  />
                ) : null}
              </Pressable>
            );
          }}
        />
      )}

      <View
        className="px-6 pt-2"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <Button
          label={labels.save}
          onPress={save}
          disabled={sheet.selectedId === null}
        />
      </View>
    </View>
  );
};

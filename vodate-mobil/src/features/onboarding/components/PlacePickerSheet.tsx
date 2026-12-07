import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { Button, Text, TextField } from "@src/shared/ui";

import { usePlacePicker } from "../hooks/usePlacePicker";
import type { Place } from "../types";

interface PlacePickerSheetProps {
  title: string;
  places: readonly Place[];
  isLoading: boolean;
  initialId: number | null;
  onSave: (id: number) => void;
}

/**
 * Body of the province/district form sheets: search on top, the list in the
 * middle and "Save" at the bottom. Saving calls `onSave` and closes the sheet.
 */
export const PlacePickerSheet = ({
  title,
  places,
  isLoading,
  initialId,
  onSave,
}: PlacePickerSheetProps) => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const insets = useSafeAreaInsets();
  const picker = usePlacePicker(places, initialId);

  const save = () => {
    if (picker.selectedId === null) return;
    onSave(picker.selectedId);
    router.back();
  };

  return (
    <View className="flex-1 bg-background">
      <View className="gap-4 px-6 pt-6 pb-2">
        <Text variant="heading">{title}</Text>
        <TextField
          control={picker.control}
          name="query"
          placeholder={t("onboarding.location.picker.searchPlaceholder")}
          accessibilityLabel={t("onboarding.location.picker.searchPlaceholder")}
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
      </View>

      {isLoading ? (
        <ActivityIndicator className="mt-6" color={colors.primary} />
      ) : (
        <FlashList
          data={picker.items}
          keyExtractor={(item) => String(item.id)}
          extraData={picker.selectedId}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListEmptyComponent={
            <Text tone="secondary" align="center" className="mt-6">
              {t("onboarding.location.picker.noResults")}
            </Text>
          }
          renderItem={({ item }) => {
            const selected = item.id === picker.selectedId;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => picker.select(item.id)}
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
          label={t("onboarding.location.picker.save")}
          onPress={save}
          disabled={picker.selectedId === null}
        />
      </View>
    </View>
  );
};

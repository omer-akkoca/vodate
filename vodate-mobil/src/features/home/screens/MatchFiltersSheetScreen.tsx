import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, IconButton, StickyFooter, Text } from "@src/shared/ui";

import { AgeRangeSlider } from "../components/AgeRangeSlider";
import { GenderChips } from "../components/GenderChips";
import { ThresholdSlider } from "../components/ThresholdSlider";
import { useCategories } from "../hooks/useCategories";
import { useMatchFiltersDraft } from "../hooks/useMatchFiltersDraft";
import { AGE_SLIDER_MAX, hasThreshold } from "../lib/matchFilters";

export const MatchFiltersSheetScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const {
    draft: filters,
    setThreshold,
    toggleGender,
    setAgeRange,
    reset,
    apply,
  } = useMatchFiltersDraft();
  const canApply = hasThreshold(filters);
  const { categories, isLoading, isError, retry } = useCategories();

  const formatAge = (age: number) =>
    age >= AGE_SLIDER_MAX ? t("home.matches.agePlus", { age }) : String(age);

  return (
    <View className="flex-1 bg-surface">
      <View collapsable={false} />
      <View collapsable={false} className="flex-1">
        <ScrollView
          nestedScrollEnabled
          className="flex-1"
          contentContainerClassName="gap-8 px-6 pt-8 pb-10"
        >
          <View className="flex-row items-center justify-between">
            <Text variant="heading">{t("home.matches.filtersTitle")}</Text>
            <IconButton
              icon={{ ios: "arrow.counterclockwise", android: "restart_alt" }}
              onPress={reset}
              accessibilityLabel={t("home.matches.reset")}
              testID="match-filters-reset"
            />
          </View>

          <View className="gap-4">
            <Text variant="label" tone="secondary">
              {t("home.matches.categories")}
            </Text>
            {isLoading ? <ActivityIndicator color={colors.primary} /> : null}
            {isError ? (
              <View className="gap-2">
                <Text variant="caption" tone="danger">
                  {t("common.errors.generic")}
                </Text>
                <Button
                  label={t("common.actions.retry")}
                  variant="outlined"
                  fullWidth={false}
                  onPress={retry}
                />
              </View>
            ) : null}
            {categories.map((category) => (
              <ThresholdSlider
                key={category.slug}
                category={category}
                value={filters.thresholds[category.slug] ?? 0}
                onChange={(value) => setThreshold(category.slug, value)}
              />
            ))}
          </View>

          <View className="gap-3">
            <Text variant="label" tone="secondary">
              {t("home.matches.gender")}
            </Text>
            <GenderChips selected={filters.genders} onToggle={toggleGender} />
          </View>

          <View className="gap-3">
            <Text variant="label" tone="secondary">
              {t("home.matches.ageRange")}
            </Text>
            <AgeRangeSlider
              min={filters.minAge}
              max={filters.maxAge}
              onChange={setAgeRange}
              formatAge={formatAge}
              minLabel={t("home.matches.ageMin")}
              maxLabel={t("home.matches.ageMax")}
            />
          </View>
        </ScrollView>
      </View>

      <StickyFooter>
        <Button
          label={t("home.matches.apply")}
          disabled={!canApply}
          onPress={() => {
            apply();
            router.back();
          }}
          testID="match-filters-apply"
        />
      </StickyFooter>
    </View>
  );
};

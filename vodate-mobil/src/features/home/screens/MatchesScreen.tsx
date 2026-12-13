import { FlashList } from "@shopify/flash-list";
import { router, Stack } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, Text } from "@src/shared/ui";

import { MatchRow } from "../components/MatchRow";
import { useCategories } from "../hooks/useCategories";
import { useMatches } from "../hooks/useMatches";

const RowSeparator = () => <View className="h-3" />;

const openFilters = () => router.push("/match-filters");

export const MatchesScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const {
    matches,
    needsThreshold,
    isLoading,
    isFetchingNextPage,
    errorKey,
    isRefreshing,
    refresh,
    loadMore,
  } = useMatches();
  const { categories } = useCategories();
  const categoriesBySlug = useMemo(
    () => new Map(categories.map((category) => [category.slug, category])),
    [categories],
  );

  const header = (
    <Stack.Screen
      options={{
        headerRight: () => (
          <Button
            label={t("home.matches.filter")}
            variant="text"
            fullWidth={false}
            onPress={openFilters}
            className="h-10 px-2"
            testID="matches-filter"
          />
        ),
      }}
    />
  );

  if (needsThreshold) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background px-6">
        {header}
        <Text variant="heading" align="center">
          {t("home.pages.matches")}
        </Text>
        <Text tone="danger" align="center">
          {t("home.matches.errors.thresholdsEmpty")}
        </Text>
        <Button
          label={t("home.matches.pickFilter")}
          fullWidth={false}
          onPress={openFilters}
        />
      </View>
    );
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {header}
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const error = errorKey ? (
    <View className="items-center gap-3 py-6">
      <Text tone="danger" align="center">
        {t(errorKey)}
      </Text>
      <Button
        label={t("common.actions.retry")}
        variant="outlined"
        fullWidth={false}
        onPress={refresh}
      />
    </View>
  ) : null;

  return (
    <View className="flex-1 bg-background">
      {header}
      <FlashList
        data={matches}
        keyExtractor={(match) => match.userId}
        renderItem={({ item }) => (
          <MatchRow match={item} categories={categoriesBySlug} />
        )}
        ItemSeparatorComponent={RowSeparator}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={refresh}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        ListHeaderComponent={
          <Text variant="title" className="mb-6">
            {t("home.pages.matches")}
          </Text>
        }
        ListEmptyComponent={
          error ?? (
            <Text tone="secondary" align="center" className="mt-10">
              {t("home.matches.empty")}
            </Text>
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator
              color={colors.primary}
              style={{ marginTop: 16 }}
            />
          ) : matches.length > 0 ? (
            error
          ) : null
        }
      />
    </View>
  );
};

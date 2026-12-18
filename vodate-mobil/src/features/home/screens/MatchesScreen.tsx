import { FlashList } from "@shopify/flash-list";
import { router, Stack } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, EmptyState, Text } from "@src/shared/ui";

import { MatchesFilterPrompt } from "../components/MatchesFilterPrompt";
import { MatchRow } from "../components/MatchRow";
import { useCategories } from "../hooks/useCategories";
import { useMatches } from "../hooks/useMatches";

const RowSeparator = () => <View className="h-3" />;

const openFilters = () => router.push("/match-filters");

const openThread = (userId: string) =>
  router.push({ pathname: "/messages/[userId]", params: { userId } });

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
        title: t("home.pages.matches"),
        headerRight: ({ tintColor }) => (
          <Pressable
            onPress={openFilters}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t("home.matches.filter")}
            testID="matches-filter"
          >
            <SymbolView
              name={{
                ios: "line.3.horizontal.decrease",
                android: "filter_list",
              }}
              size={20}
              weight="semibold"
              tintColor={tintColor ?? colors.foreground}
            />
          </Pressable>
        ),
      }}
    />
  );

  if (needsThreshold) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {header}
        <MatchesFilterPrompt onPickFilter={openFilters} />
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

  if (matches.length === 0 && !errorKey) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {header}
        <EmptyState
          icon={{ ios: "person.2.slash", android: "group_off" }}
          title={t("home.matches.empty.title")}
          description={t("home.matches.empty.description")}
          testID="matches-empty"
        />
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
          <MatchRow
            match={item}
            categories={categoriesBySlug}
            onMessage={openThread}
          />
        )}
        ItemSeparatorComponent={RowSeparator}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={refresh}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 16,
          paddingBottom: 40,
        }}
        ListEmptyComponent={error}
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

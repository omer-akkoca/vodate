import { FlashList } from "@shopify/flash-list";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { LeaderboardRow } from "../components/LeaderboardRow";
import { useMonthlyLeaderboard } from "../hooks/useMonthlyLeaderboard";

const RowSeparator = () => <View className="h-3" />;

export const MonthlyTopScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const { monthName, top, me, isLoading, isError, isRefreshing, refresh } =
    useMonthlyLeaderboard();

  const title = monthName ? (
    <Text variant="title" className="mb-6">
      {t("home.monthlyTop.title", { month: monthName })}
    </Text>
  ) : null;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError && top.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text tone="secondary" align="center">
          {t("home.monthlyTop.error")}
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlashList
        data={top}
        keyExtractor={(entry) => entry.userId}
        renderItem={({ item }) => <LeaderboardRow entry={item} />}
        ItemSeparatorComponent={RowSeparator}
        refreshing={isRefreshing}
        onRefresh={refresh}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        ListHeaderComponent={title}
        ListEmptyComponent={
          <Text tone="secondary" align="center" className="mt-10">
            {t("home.monthlyTop.empty")}
          </Text>
        }
        ListFooterComponent={
          me ? (
            <View>
              <Text tone="tertiary" align="center" className="my-3">
                {t("home.monthlyTop.gap")}
              </Text>
              <LeaderboardRow entry={me} />
            </View>
          ) : null
        }
      />
    </View>
  );
};

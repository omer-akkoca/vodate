import { FlashList } from "@shopify/flash-list";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { FloatingBackButton } from "../components/FloatingBackButton";
import { LeaderboardRow } from "../components/LeaderboardRow";
import { MonthlyChampionCard } from "../components/MonthlyChampionCard";
import { useMonthlyLeaderboard } from "../hooks/useMonthlyLeaderboard";

const RowSeparator = () => <View className="h-px bg-border my-4" />;

export const MonthlyTopScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const { monthName, top, me, isLoading, isError, isRefreshing, refresh } =
    useMonthlyLeaderboard();
  const [champion, ...rest] = top;

  const header = (
    <View className="mb-4 gap-6 pt-14">
      {monthName ? (
        <View className="gap-2">
          <Text variant="title" className="text-center">
            {t("home.monthlyTop.title", { month: monthName })}
          </Text>
          <Text tone="secondary" align="center">
            {t("home.monthlyTop.subtitle")}
          </Text>
        </View>
      ) : null}
      {champion ? <MonthlyChampionCard entry={champion} /> : null}
    </View>
  );

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
        <FloatingBackButton />
      </View>
    );
  }

  if (isError && top.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text tone="secondary" align="center">
          {t("home.monthlyTop.error")}
        </Text>
        <FloatingBackButton />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlashList
        data={rest}
        keyExtractor={(entry) => entry.userId}
        renderItem={({ item }) => <LeaderboardRow entry={item} />}
        ItemSeparatorComponent={RowSeparator}
        refreshing={isRefreshing}
        onRefresh={refresh}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        ListHeaderComponent={header}
        ListEmptyComponent={
          champion ? null : (
            <Text tone="secondary" align="center" className="mt-10">
              {t("home.monthlyTop.empty")}
            </Text>
          )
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
      <FloatingBackButton />
    </View>
  );
};

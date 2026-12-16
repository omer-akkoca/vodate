import { FlashList } from "@shopify/flash-list";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { EventListItem } from "../components/EventListItem";
import { ExploreEmptyState } from "../components/ExploreEmptyState";
import { useOpenLink } from "../hooks/useOpenLink";
import { usePublishedEvents } from "../hooks/usePublishedEvents";

const EventSeparator = () => <View className="h-4" />;

export const ExploreScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const openLink = useOpenLink();
  const insets = useSafeAreaInsets();
  // iOS applies the top inset via contentInsetAdjustmentBehavior; Android has no equivalent.
  const topInset = Platform.OS === "android" ? insets.top : 0;
  const {
    events,
    isLoading,
    isError,
    isFetchingNextPage,
    isRefreshing,
    loadMore,
    refresh,
  } = usePublishedEvents();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (isError && events.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Text tone="secondary" align="center">
          {t("explore.error")}
        </Text>
      </View>
    );
  }

  if (events.length === 0) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ExploreEmptyState
          title={t("explore.empty.title")}
          description={t("explore.empty.description")}
          actionLabel={t("common.actions.retry")}
          onAction={refresh}
          isLoading={isRefreshing}
        />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlashList
        data={events}
        keyExtractor={(event) => event.id}
        renderItem={({ item }) => (
          <EventListItem event={item} onOpenLink={openLink} />
        )}
        ItemSeparatorComponent={EventSeparator}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={refresh}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: topInset + 16,
        }}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator className="my-6" color={colors.primary} />
          ) : null
        }
      />
    </View>
  );
};

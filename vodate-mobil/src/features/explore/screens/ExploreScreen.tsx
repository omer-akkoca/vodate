import { FlashList } from "@shopify/flash-list";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { EventListItem } from "../components/EventListItem";
import { useOpenLink } from "../hooks/useOpenLink";
import { usePublishedEvents } from "../hooks/usePublishedEvents";

const EventSeparator = () => <View className="h-4" />;

export const ExploreScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const openLink = useOpenLink();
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
        contentContainerStyle={{ paddingHorizontal: 16 }}
        ListEmptyComponent={
          <Text tone="secondary" align="center" className="mt-10 px-6">
            {t("explore.empty")}
          </Text>
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator className="my-6" color={colors.primary} />
          ) : null
        }
      />
    </View>
  );
};

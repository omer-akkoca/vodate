import { FlashList } from "@shopify/flash-list";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Button, EmptyState, Text } from "@src/shared/ui";

import { NotificationRow } from "../components/NotificationRow";
import { useMarkNotificationsRead } from "../hooks/useMarkNotificationsRead";
import { useNotifications } from "../hooks/useNotifications";
import { useUnreadNotificationCount } from "../hooks/useUnreadNotificationCount";

const RowSeparator = () => <View className="h-2" />;

const LoadError = ({ onRetry }: { onRetry: () => void }) => {
  const { t } = useTranslation();
  return (
    <View className="items-center gap-3 px-6 py-6">
      <Text tone="secondary" align="center">
        {t("common.errors.generic")}
      </Text>
      <Button
        label={t("common.actions.retry")}
        variant="outlined"
        fullWidth={false}
        className="self-center"
        onPress={onRetry}
      />
    </View>
  );
};

export const NotificationsScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const unreadCount = useUnreadNotificationCount();
  const {
    notifications,
    isLoading,
    isError,
    isFetchingNextPage,
    isRefreshing,
    refresh,
    loadMore,
  } = useNotifications();
  useMarkNotificationsRead(!isLoading && unreadCount > 0);

  const header = <Stack.Screen options={{ title: t("notifications.title") }} />;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        {header}
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (notifications.length === 0) {
    return (
      <ScrollView
        className="flex-1 bg-background"
        contentContainerClassName="grow justify-center"
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {header}
        {isError ? (
          <LoadError onRetry={refresh} />
        ) : (
          <EmptyState
            icon={{ ios: "bell", android: "notifications" }}
            title={t("notifications.empty.title")}
            description={t("notifications.empty.description")}
            testID="notifications-empty"
          />
        )}
      </ScrollView>
    );
  }

  return (
    <View className="flex-1 bg-background">
      {header}
      <FlashList
        data={notifications}
        keyExtractor={(notification) => notification.id}
        renderItem={({ item }) => <NotificationRow notification={item} />}
        ItemSeparatorComponent={RowSeparator}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={refresh}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16 }}
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator
              color={colors.primary}
              style={{ marginTop: 16 }}
            />
          ) : isError ? (
            <LoadError onRetry={refresh} />
          ) : null
        }
      />
    </View>
  );
};

import { FlashList } from "@shopify/flash-list";
import { Stack } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { AppCard, Avatar, Button, EmptyState, Text } from "@src/shared/ui";

import { LoadError } from "../components/LoadError";
import { useBlockedUsers } from "../hooks/useBlockedUsers";
import { useBlockUser } from "../hooks/useBlockUser";

const AVATAR_SIZE = 40;

const RowSeparator = () => <View className="h-3" />;

export const BlockedUsersScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const { data: users, isPending, refetch } = useBlockedUsers();
  const { unblock, pendingUserId } = useBlockUser();

  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ title: t("messages.block.listTitle") }} />
      {users ? (
        <FlashList
          data={users}
          extraData={pendingUserId}
          keyExtractor={(user) => user.userId}
          renderItem={({ item: { userId, username, avatarUrl } }) => (
            <AppCard className="flex-row items-center gap-3 px-4 py-3">
              <Avatar
                uri={avatarUrl}
                size={AVATAR_SIZE}
                accessibilityLabel={t("messages.avatarLabel", { username })}
              />
              <Text variant="label" numberOfLines={1} className="flex-1">
                {t("messages.username", { username })}
              </Text>
              <Button
                label={t("messages.block.unblock")}
                accessibilityLabel={t("messages.block.unblockLabel", {
                  username,
                })}
                variant="text"
                fullWidth={false}
                className="h-11 self-center px-2"
                loading={pendingUserId === userId}
                disabled={pendingUserId !== null}
                onPress={() => unblock(userId)}
              />
            </AppCard>
          )}
          ItemSeparatorComponent={RowSeparator}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
          ListEmptyComponent={
            <View className="pt-16">
              <EmptyState
                icon={{ ios: "hand.raised", android: "block" }}
                title={t("messages.block.emptyTitle")}
                description={t("messages.block.emptyDescription")}
              />
            </View>
          }
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          {isPending ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <LoadError onRetry={() => void refetch()} />
          )}
        </View>
      )}
    </View>
  );
};

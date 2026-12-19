import { router, Stack, useLocalSearchParams } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, ScrollView, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { AppCard, Avatar, EmptyState, MenuItem, Text } from "@src/shared/ui";

import { CategoryMatchRow } from "../components/CategoryMatchRow";
import { LoadError } from "../components/LoadError";
import { OverallMatchCard } from "../components/OverallMatchCard";
import { useBlockUser } from "../hooks/useBlockUser";
import { useClearChat } from "../hooks/useClearChat";
import { useConversationDetails } from "../hooks/useConversationDetails";
import { useThread } from "../hooks/useThread";
import type { ConversationDetails, Thread } from "../types";

const AVATAR_SIZE = 96;

/** The other user of a thread: profile, agreement and chat actions. */
export const ConversationDetailsScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const details = useConversationDetails(userId);
  const thread = useThread(userId);
  const header = (
    <Stack.Screen options={{ title: t("messages.details.title") }} />
  );

  if (details.data && thread.data) {
    return (
      <>
        {header}
        <DetailsView details={details.data} thread={thread.data} />
      </>
    );
  }

  const isNotFound = details.data === null || thread.data === null;
  const isPending = details.isPending || thread.isPending;

  return (
    <View className="flex-1 items-center justify-center bg-background">
      {header}
      {isNotFound ? (
        <EmptyState
          icon={{ ios: "person.slash", android: "person_off" }}
          title={t("messages.thread.notFoundTitle")}
          description={t("messages.thread.notFoundDescription")}
        />
      ) : isPending ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <LoadError
          onRetry={() => {
            if (details.isError) void details.refetch();
            if (thread.isError) void thread.refetch();
          }}
        />
      )}
    </View>
  );
};

interface DetailsViewProps {
  details: ConversationDetails;
  thread: Thread;
}

const DetailsView = ({ details, thread }: DetailsViewProps) => {
  const { t } = useTranslation();
  const { userId, username, displayName, avatarUrl } = details;
  const { conversationId, viewerState } = thread;
  const { confirmBlock, unblock, pendingUserId } = useBlockUser();
  const clearChat = useClearChat();
  const isBlocked = viewerState === "blocked";

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 px-6 pb-10 pt-2"
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="items-center gap-4">
        <Avatar
          uri={avatarUrl}
          size={AVATAR_SIZE}
          accessibilityLabel={t("messages.avatarLabel", { username })}
        />
        <View>
          {displayName ? (
            <Text variant="heading" align="center">
              {displayName}
            </Text>
          ) : null}
          <Text tone="secondary" align="center">
            {t("messages.username", { username })}
          </Text>
        </View>
      </View>

      <OverallMatchCard
        pct={details.overallPct}
        totalCommon={details.totalCommon}
      />

      {details.categories.length > 0 ? (
        <AppCard className="gap-4">
          <Text variant="label" tone="secondary">
            {t("messages.details.categories")}
          </Text>
          {details.categories.map((category) => (
            <CategoryMatchRow key={category.slug} category={category} />
          ))}
        </AppCard>
      ) : null}

      {/* Nothing to clear before the first message. */}
      {conversationId ? (
        <AppCard className="py-0">
          <MenuItem
            icon={{ ios: "trash", android: "delete" }}
            label={t("messages.details.clear")}
            onPress={() => clearChat.confirmClear(conversationId)}
            loading={clearChat.isPending}
            destructive
            testID="details-clear-chat"
          />
        </AppCard>
      ) : null}

      <AppCard className="py-0">
        <MenuItem
          icon={{ ios: "exclamationmark.bubble", android: "report" }}
          label={t("messages.report.action")}
          onPress={() =>
            router.push({ pathname: "/report-user", params: { userId } })
          }
          showDivider
          testID="details-report"
        />
        {isBlocked ? (
          <MenuItem
            icon={{ ios: "hand.raised.slash", android: "do_not_touch" }}
            label={t("messages.block.unblock")}
            onPress={() => unblock(userId)}
            loading={pendingUserId === userId}
            testID="details-unblock"
          />
        ) : (
          <MenuItem
            icon={{ ios: "hand.raised", android: "block" }}
            label={t("messages.block.confirm")}
            onPress={() => confirmBlock(userId, username)}
            loading={pendingUserId === userId}
            destructive
            testID="details-block"
          />
        )}
      </AppCard>
    </ScrollView>
  );
};

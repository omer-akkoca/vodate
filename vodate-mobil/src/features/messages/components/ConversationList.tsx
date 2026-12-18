import { FlashList } from "@shopify/flash-list";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  View,
} from "react-native";

import { useColorScheme } from "@src/core/theme";
import { EmptyState } from "@src/shared/ui";

import { useConversations } from "../hooks/useConversations";
import { useRespondToRequest } from "../hooks/useRespondToRequest";
import type { Conversation, ConversationKind } from "../types";
import { ConversationRow } from "./ConversationRow";
import { LoadError } from "./LoadError";
import { RequestActions } from "./RequestActions";

// On iOS the list runs under the translucent tab bar.
const BOTTOM_PADDING = Platform.OS === "ios" ? 110 : 24;

const RowSeparator = () => <View className="h-3" />;

const RequestRow = ({ conversation }: { conversation: Conversation }) => {
  const { accept, decline, isPending } = useRespondToRequest();

  return (
    <ConversationRow conversation={conversation}>
      <RequestActions
        username={conversation.username}
        disabled={isPending}
        onAccept={() => accept(conversation.id)}
        onDecline={() => decline(conversation.id)}
      />
    </ConversationRow>
  );
};

interface ConversationListProps {
  kind: ConversationKind;
}

/** One tab of the messages screen. */
export const ConversationList = ({ kind }: ConversationListProps) => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const {
    conversations,
    isLoading,
    isError,
    isFetchingNextPage,
    isRefreshing,
    refresh,
    loadMore,
  } = useConversations(kind);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  // Rendered outside FlashList so the message sits in the middle of the
  // visible area; the ScrollView keeps pull-to-refresh.
  if (conversations.length === 0) {
    return (
      <ScrollView
        className="flex-1 bg-background"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingBottom: BOTTOM_PADDING,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {isError ? (
          <LoadError onRetry={refresh} />
        ) : (
          <EmptyState
            icon={
              kind === "chats"
                ? { ios: "bubble.left.and.bubble.right", android: "forum" }
                : { ios: "tray", android: "inbox" }
            }
            title={t(`messages.empty.${kind}.title`)}
            description={t(`messages.empty.${kind}.description`)}
            testID={`messages-empty-${kind}`}
          />
        )}
      </ScrollView>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <FlashList
        data={conversations}
        keyExtractor={(conversation) => conversation.id}
        renderItem={({ item }) =>
          kind === "requests" ? (
            <RequestRow key={item.id} conversation={item} />
          ) : (
            <ConversationRow conversation={item} />
          )
        }
        ItemSeparatorComponent={RowSeparator}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={isRefreshing}
        onRefresh={refresh}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: BOTTOM_PADDING,
        }}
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

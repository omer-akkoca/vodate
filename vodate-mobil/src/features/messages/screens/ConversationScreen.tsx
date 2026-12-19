import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { Stack, useLocalSearchParams } from "expo-router";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColorScheme } from "@src/core/theme";
import { EmptyState } from "@src/shared/ui";

import { DaySeparator } from "../components/DaySeparator";
import { LoadError } from "../components/LoadError";
import { MessageBubble } from "../components/MessageBubble";
import { ThreadFooter } from "../components/ThreadFooter";
import { ThreadTitle } from "../components/ThreadTitle";
import { useMarkRead } from "../hooks/useMarkRead";
import { useMessages } from "../hooks/useMessages";
import { useThread } from "../hooks/useThread";
import type { Thread, ThreadItem } from "../types";

const HEADER_HEIGHT = Platform.OS === "ios" ? 44 : 56;

export const ConversationScreen = () => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { data: thread, isPending, refetch } = useThread(userId);

  if (thread) return <ThreadView thread={thread} />;

  return (
    <View className="flex-1 items-center justify-center bg-background">
      {isPending ? (
        <ActivityIndicator color={colors.primary} />
      ) : thread === null ? (
        <EmptyState
          icon={{ ios: "person.slash", android: "person_off" }}
          title={t("messages.thread.notFoundTitle")}
          description={t("messages.thread.notFoundDescription")}
        />
      ) : (
        <LoadError onRetry={() => void refetch()} />
      )}
    </View>
  );
};

const ThreadView = ({ thread }: { thread: Thread }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useColorScheme();
  const { userId, viewerState } = thread;
  const list = useRef<FlashListRef<ThreadItem>>(null);
  const messages = useMessages(userId, thread.conversationId);
  useMarkRead(thread, messages.lastReceivedAt);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior="padding"
      keyboardVerticalOffset={insets.top + HEADER_HEIGHT}
    >
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: colors["app-card"] },
          headerBackground: () => (
            <View
              className="flex-1 border-border bg-app-card"
              style={styles.headerBackground}
            />
          ),
          headerTitle: () => <ThreadTitle thread={thread} />,
        }}
      />
      <View className="flex-1">
        {messages.isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : messages.isError && messages.items.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <LoadError onRetry={messages.retry} />
          </View>
        ) : viewerState === "new" && messages.items.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <EmptyState
              icon={{ ios: "paperplane", android: "send" }}
              title={t("messages.thread.firstMessageTitle")}
              description={t("messages.thread.firstMessageDescription")}
              testID="thread-first-message"
            />
          </View>
        ) : (
          <FlashList
            ref={list}
            data={messages.items}
            keyExtractor={(item) => item.key}
            getItemType={(item) => item.type}
            renderItem={({ item }) =>
              item.type === "day" ? (
                <DaySeparator date={item.date} />
              ) : (
                <MessageBubble message={item.message} date={item.date} />
              )
            }
            maintainVisibleContentPosition={{
              startRenderingFromBottom: true,
              autoscrollToBottomThreshold: 0.2,
            }}
            onStartReached={messages.loadOlder}
            onStartReachedThreshold={0.5}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }}
            ListHeaderComponent={
              messages.isFetchingOlder ? (
                <ActivityIndicator
                  color={colors.primary}
                  style={{ marginVertical: 12 }}
                />
              ) : null
            }
          />
        )}
      </View>
      <ThreadFooter
        thread={thread}
        onSend={() => void list.current?.scrollToEnd({ animated: true })}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  headerBackground: { borderBottomWidth: StyleSheet.hairlineWidth },
});

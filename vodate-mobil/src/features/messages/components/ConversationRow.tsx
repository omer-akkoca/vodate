import { router } from "expo-router";
import type { PropsWithChildren } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import {
  formatNumber,
  formatShortDate,
  formatTime,
} from "@src/shared/lib/format";
import { AppCard, Avatar, Text } from "@src/shared/ui";

import { getDayKind, parseTimestamp } from "../lib/messageDates";
import type { Conversation } from "../types";

const AVATAR_SIZE = 48;

type ConversationRowProps = PropsWithChildren<{
  conversation: Conversation;
}>;

/** Opens the thread. `children` (request buttons) go below the preview. */
export const ConversationRow = ({
  conversation,
  children,
}: ConversationRowProps) => {
  const { t } = useTranslation();
  const { userId, username, lastMessage, unreadCount } = conversation;

  const date = parseTimestamp(conversation.lastMessageAt);
  const time =
    getDayKind(date) === "today" ? formatTime(date) : formatShortDate(date);
  const preview = conversation.isLastMessageMine
    ? t("messages.list.mine", { message: lastMessage })
    : lastMessage;
  const isUnread = unreadCount > 0;
  // Received requests are in their own tab; only sent ones need the label.
  const isSentRequest =
    conversation.isPending && conversation.isLastMessageMine;

  return (
    <AppCard className="gap-3 px-4 py-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={[
          t("messages.username", { username }),
          preview,
          time,
          isSentRequest ? t("messages.request.sent") : null,
          isUnread ? t("messages.list.unread", { count: unreadCount }) : null,
        ]
          .filter(Boolean)
          .join(", ")}
        onPress={() =>
          router.push({ pathname: "/messages/[userId]", params: { userId } })
        }
        className="flex-row items-center gap-3 active:opacity-60"
        testID={`conversation-${userId}`}
      >
        <Avatar
          uri={conversation.avatarUrl}
          size={AVATAR_SIZE}
          accessibilityLabel={t("messages.avatarLabel", { username })}
        />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-2">
            <Text variant="label" numberOfLines={1} className="flex-1">
              {t("messages.username", { username })}
            </Text>
            <Text variant="caption" tone="tertiary">
              {time}
            </Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Text
              variant="caption"
              tone={isUnread ? "default" : "secondary"}
              numberOfLines={1}
              className={isUnread ? "flex-1 font-medium" : "flex-1"}
            >
              {preview}
            </Text>
            {isUnread ? (
              <View className="min-w-5 items-center rounded-full bg-primary px-1.5">
                <Text variant="caption" tone="onPrimary">
                  {formatNumber(unreadCount)}
                </Text>
              </View>
            ) : null}
          </View>
          {isSentRequest ? (
            <Text variant="caption" tone="primary">
              {t("messages.request.sent")}
            </Text>
          ) : null}
        </View>
      </Pressable>
      {children}
    </AppCard>
  );
};

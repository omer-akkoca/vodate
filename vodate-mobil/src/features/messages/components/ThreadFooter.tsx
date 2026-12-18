import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Text } from "@src/shared/ui";

import { useBlockUser } from "../hooks/useBlockUser";
import { useKeyboardVisible } from "../hooks/useKeyboardVisible";
import { useRespondToRequest } from "../hooks/useRespondToRequest";
import type { Thread } from "../types";
import { MessageComposer } from "./MessageComposer";
import { RequestActions } from "./RequestActions";

const SPACING = 12;

interface ThreadFooterProps {
  thread: Thread;
  onSend: () => void;
}

/** What the user can do in the thread: write, wait, answer or unblock. */
export const ThreadFooter = ({ thread, onSend }: ThreadFooterProps) => {
  const insets = useSafeAreaInsets();
  const isKeyboardVisible = useKeyboardVisible();

  return (
    <View
      className="border-t border-border bg-background px-4 pt-3"
      // The keyboard already covers the home indicator area.
      style={{
        paddingBottom: (isKeyboardVisible ? 0 : insets.bottom) + SPACING,
      }}
    >
      <FooterContent thread={thread} onSend={onSend} />
    </View>
  );
};

const FooterContent = ({ thread, onSend }: ThreadFooterProps) => {
  const { t } = useTranslation();
  const request = useRespondToRequest();
  const { unblock, pendingUserId } = useBlockUser();
  const { userId, username, conversationId, viewerState } = thread;

  if (viewerState === "blocked") {
    return (
      <View className="gap-3">
        <Text variant="caption" tone="secondary" align="center">
          {t("messages.block.blocked")}
        </Text>
        <Button
          label={t("messages.block.unblock")}
          variant="outlined"
          className="h-11"
          loading={pendingUserId !== null}
          onPress={() => unblock(userId)}
        />
      </View>
    );
  }

  if (viewerState === "request_sent") {
    return (
      <View className="gap-1" testID="message-request-sent">
        <Text variant="label" align="center">
          {t("messages.request.sent")}
        </Text>
        <Text variant="caption" tone="secondary" align="center">
          {t("messages.request.sentDescription", { username })}
        </Text>
      </View>
    );
  }

  if (viewerState === "request_received" && conversationId) {
    return (
      <View className="gap-3">
        <Text variant="caption" tone="secondary" align="center">
          {t("messages.request.received", { username })}
        </Text>
        <RequestActions
          username={username}
          disabled={request.isPending}
          onAccept={() => request.accept(conversationId)}
          onDecline={() => request.decline(conversationId, router.back)}
        />
      </View>
    );
  }

  return (
    <MessageComposer
      userId={userId}
      hint={conversationId ? undefined : t("messages.composer.requestHint")}
      onSend={onSend}
    />
  );
};

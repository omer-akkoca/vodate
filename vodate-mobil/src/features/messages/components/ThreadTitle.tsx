import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";

import { Avatar, Text } from "@src/shared/ui";

import type { Thread } from "../types";

const AVATAR_SIZE = 32;

interface ThreadTitleProps {
  thread: Thread;
}

/** Header title of a thread: avatar and username; opens the details page. */
export const ThreadTitle = ({ thread }: ThreadTitleProps) => {
  const { t } = useTranslation();
  const { userId, username, avatarUrl } = thread;

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/conversation-details", params: { userId } })
      }
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={t("messages.details.open", { username })}
      testID="thread-title"
      className="flex-row items-center gap-2 active:opacity-60"
    >
      <Avatar
        uri={avatarUrl}
        size={AVATAR_SIZE}
        accessibilityLabel={t("messages.avatarLabel", { username })}
      />
      <Text variant="button" numberOfLines={1}>
        {t("messages.username", { username })}
      </Text>
    </Pressable>
  );
};

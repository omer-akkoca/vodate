import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { Avatar, Text } from "@src/shared/ui";

import type { Thread } from "../types";

const AVATAR_SIZE = 32;

interface ThreadTitleProps {
  thread: Thread;
}

/** Header title of a thread: avatar and username. */
export const ThreadTitle = ({ thread }: ThreadTitleProps) => {
  const { t } = useTranslation();
  const { username, avatarUrl } = thread;

  return (
    <View className="flex-row items-center gap-2">
      <Avatar
        uri={avatarUrl}
        size={AVATAR_SIZE}
        accessibilityLabel={t("messages.avatarLabel", { username })}
      />
      <Text variant="button" numberOfLines={1}>
        {t("messages.username", { username })}
      </Text>
    </View>
  );
};

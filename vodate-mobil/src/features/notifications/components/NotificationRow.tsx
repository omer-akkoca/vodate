import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { cn } from "@src/shared/lib/cn";
import { Avatar, Text } from "@src/shared/ui";

import { useNotificationRow } from "../hooks/useNotificationRow";
import type { AppNotification } from "../types";

const AVATAR_SIZE = 44;
const ICON_SIZE = 22;

interface NotificationRowProps {
  notification: AppNotification;
}

export const NotificationRow = ({ notification }: NotificationRowProps) => {
  const { colors } = useColorScheme();
  const { text, time, open } = useNotificationRow(notification);
  const { actor, isRead } = notification;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${text}, ${time}`}
      disabled={!open}
      onPress={open}
      className={cn(
        "flex-row items-center gap-3 rounded-2xl px-4 py-3 active:opacity-60",
        isRead ? "bg-background" : "bg-app-card",
      )}
      style={{ borderCurve: "continuous" }}
      testID={`notification-${notification.id}`}
    >
      {actor ? (
        <Avatar
          uri={actor.avatarUrl}
          size={AVATAR_SIZE}
          accessibilityLabel={actor.username ?? ""}
        />
      ) : (
        <View
          className="items-center justify-center rounded-full bg-primary/10"
          style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
        >
          <SymbolView
            name={{ ios: "flame", android: "local_fire_department" }}
            size={ICON_SIZE}
            tintColor={colors.primary}
          />
        </View>
      )}
      <Text
        numberOfLines={3}
        className={cn("flex-1", !isRead && "font-medium")}
      >
        {text}
      </Text>
      <Text variant="caption" tone="tertiary">
        {time}
      </Text>
      {isRead ? null : <View className="size-2 rounded-full bg-primary" />}
    </Pressable>
  );
};

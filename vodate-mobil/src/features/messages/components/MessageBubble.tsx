import { View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { formatTime } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import type { Message } from "../types";

interface MessageBubbleProps {
  message: Message;
  date: Date;
}

export const MessageBubble = ({ message, date }: MessageBubbleProps) => (
  <View
    accessible
    className={cn(
      "my-1 max-w-[80%] rounded-2xl px-4 py-2",
      message.isMine
        ? "self-end rounded-br-md bg-primary"
        : "self-start rounded-bl-md bg-app-card",
    )}
  >
    <Text tone={message.isMine ? "onPrimary" : "default"}>{message.body}</Text>
    <Text
      variant="caption"
      tone={message.isMine ? "onPrimary" : "tertiary"}
      align="right"
      className="text-xs"
    >
      {formatTime(date)}
    </Text>
  </View>
);

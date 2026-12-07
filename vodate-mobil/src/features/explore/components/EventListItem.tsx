import { View } from "react-native";

import { Text } from "@src/shared/ui";

import type { ExploreEvent } from "../types";
import { TweetCard } from "./TweetCard";

interface EventListItemProps {
  event: ExploreEvent;
  onOpenLink: (url: string) => void;
}

export const EventListItem: React.FC<EventListItemProps> = ({
  event,
  onOpenLink,
}) => (
  <View className="gap-2 px-4 py-3">
    <Text variant="heading">Taraflar</Text>
    <TweetCard tweet={event.tweet} onOpenLink={onOpenLink} />
  </View>
);

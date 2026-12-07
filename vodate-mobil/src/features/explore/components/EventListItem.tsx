import { View } from "react-native";

import { Text } from "@src/shared/ui";

import type { ExploreEvent } from "../types";
import { EventVoteSides } from "./EventVoteSides";
import { TweetCard } from "./TweetCard";

interface EventListItemProps {
  event: ExploreEvent;
  onOpenLink: (url: string) => void;
}

export const EventListItem: React.FC<EventListItemProps> = ({
  event,
  onOpenLink,
}) => (
  <View className="gap-3 bg-surface p-4">
    {event.title ? (
      <Text variant="heading" accessibilityRole="header">
        {event.title}
      </Text>
    ) : null}
    <EventVoteSides event={event} />
    <TweetCard tweet={event.tweet} onOpenLink={onOpenLink} />
  </View>
);

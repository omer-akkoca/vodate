import { AppCard, Text } from "@src/shared/ui";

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
  <AppCard className="gap-3 border border-border">
    {event.category ? (
      <Text variant="label" tone="secondary" numberOfLines={1}>
        {event.category.emoji
          ? `${event.category.emoji} ${event.category.name}`
          : event.category.name}
      </Text>
    ) : null}
    {event.title ? (
      <Text variant="heading" accessibilityRole="header">
        {event.title}
      </Text>
    ) : null}
    <TweetCard tweet={event.tweet} onOpenLink={onOpenLink} />
    <EventVoteSides event={event} />
  </AppCard>
);

import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatNumber } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import { useEventVote } from "../hooks/useEventVote";
import type { ExploreEvent } from "../types";
import { SideVoteOption } from "./SideVoteOption";

interface EventVoteSidesProps {
  event: ExploreEvent;
}

export const EventVoteSides: React.FC<EventVoteSidesProps> = ({ event }) => {
  const { t } = useTranslation();
  const { results, canVote, errorReason, castVote } = useEventVote(event);

  return (
    <View className="gap-2">
      {event.sides.map((side) => (
        <SideVoteOption
          key={side.id}
          name={side.name}
          result={
            results?.sides.find((result) => result.sideId === side.id) ?? null
          }
          disabled={!canVote}
          onPress={() => castVote(side.id)}
        />
      ))}
      {results ? (
        <Text variant="caption" tone="secondary">
          {t("explore.vote.total", {
            count: results.totalVotes,
            value: formatNumber(results.totalVotes),
          })}
        </Text>
      ) : !event.votingOpen ? (
        <Text variant="caption" tone="tertiary">
          {t("explore.vote.closed")}
        </Text>
      ) : null}
      {errorReason ? (
        <Text variant="caption" tone="danger">
          {t(`explore.vote.error.${errorReason}`)}
        </Text>
      ) : null}
    </View>
  );
};

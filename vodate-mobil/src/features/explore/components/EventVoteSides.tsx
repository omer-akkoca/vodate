import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { formatNumber } from "@src/shared/lib/format";
import { Text } from "@src/shared/ui";

import { useEventVote } from "../hooks/useEventVote";
import { getWinningSideId } from "../lib/eventResults";
import type { ExploreEvent } from "../types";
import { SideVoteOption } from "./SideVoteOption";

interface EventVoteSidesProps {
  event: ExploreEvent;
}

export const EventVoteSides: React.FC<EventVoteSidesProps> = ({ event }) => {
  const { t } = useTranslation();
  const { results, canVote, errorReason, castVote } = useEventVote(event);
  // Fresh count after voting; the fetched one before.
  const totalVotes = results?.totalVotes ?? event.totalVotes;
  const winningSideId = results ? getWinningSideId(results.sides) : null;

  return (
    <View className="gap-2">
      {event.sides.map((side) => (
        <SideVoteOption
          key={side.id}
          name={side.name}
          result={
            results?.sides.find((result) => result.sideId === side.id) ?? null
          }
          isWinner={side.id === winningSideId}
          disabled={!canVote}
          onPress={() => castVote(side.id)}
        />
      ))}
      <View className="flex-row items-center gap-2">
        {results ? (
          <Text variant="caption" tone="secondary" className="flex-1">
            {t("explore.vote.saved")}
          </Text>
        ) : event.votingOpen ? (
          <Text variant="caption" tone="secondary" className="flex-1">
            {t("explore.vote.prompt")}
          </Text>
        ) : (
          <Text variant="caption" tone="tertiary" className="flex-1">
            {t("explore.vote.closed")}
          </Text>
        )}
        <Text variant="caption" tone="secondary" className="ml-auto">
          {t("explore.vote.total", {
            count: totalVotes,
            value: formatNumber(totalVotes),
          })}
        </Text>
      </View>
      {errorReason ? (
        <Text variant="caption" tone="danger">
          {t(`explore.vote.error.${errorReason}`)}
        </Text>
      ) : null}
    </View>
  );
};

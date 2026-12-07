import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { castVote, getEventResults } from "../api/vote.api";
import { toVoteErrorReason } from "../lib/voteError";
import type { ExploreEvent } from "../types";
import { exploreKeys } from "./queryKeys";

/**
 * Vote state of one event. The list only holds events the user hasn't voted
 * on, so results never load up front: a successful vote writes the returned
 * results into the cache. If the server says the user already voted (another
 * device, stale list), the results are fetched instead.
 */
export const useEventVote = (event: ExploreEvent) => {
  const queryClient = useQueryClient();
  const resultsKey = exploreKeys.eventResults(event.id);

  const results = useQuery({
    queryKey: resultsKey,
    queryFn: () => getEventResults(event.id),
    enabled: false,
  });

  const vote = useMutation({
    mutationFn: (sideId: string) => castVote(event.id, sideId),
    onSuccess: (data) => {
      queryClient.setQueryData(resultsKey, data);
    },
    onError: (error) => {
      // Voted from another device or before the list refreshed: show results.
      if (toVoteErrorReason(error) === "alreadyVoted") {
        void queryClient.prefetchQuery({
          queryKey: resultsKey,
          queryFn: () => getEventResults(event.id),
        });
      }
    },
  });

  const reason = vote.error ? toVoteErrorReason(vote.error) : null;
  // `alreadyVoted` is resolved by loading the results, not shown as an error.
  const errorReason = reason === "alreadyVoted" ? null : reason;

  return {
    results: results.data ?? null,
    isVoting: vote.isPending,
    canVote: event.votingOpen && !results.data && !vote.isPending,
    errorReason,
    castVote: vote.mutate,
  };
};

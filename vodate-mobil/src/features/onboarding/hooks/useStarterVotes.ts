import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";

import { useSession } from "@src/features/auth";
import {
  castVote,
  getEventsByIds,
  toVoteErrorReason,
} from "@src/features/explore";

import { getStarterEventIds, getVotedEventIds } from "../api/starterVotes.api";
import {
  getStarterProgress,
  markStarterEventAnswered,
  orderByIds,
  splitStarterEvents,
} from "../lib/starterVotes";
import type { StarterVotes } from "../types";
import { onboardingKeys } from "./queryKeys";

const loadStarterVotes = async (userId: string): Promise<StarterVotes> => {
  const starterIds = await getStarterEventIds();
  const votedIds = await getVotedEventIds(userId, starterIds);
  const { answeredCount, remainingIds } = splitStarterEvents(
    starterIds,
    votedIds,
  );
  const events = await getEventsByIds(remainingIds);
  return { answeredCount, events: orderByIds(events, remainingIds) };
};

interface VoteVariables {
  eventId: string;
  sideId: string;
}

/**
 * Starter-vote step. Only the starter events the user hasn't voted on are
 * loaded, so leaving the app halfway resumes where they left off. Each vote
 * removes the event from the cached queue; after the last one the location
 * step opens. An event the server says is already voted on (another device)
 * or closed is skipped the same way, so the user can never get stuck.
 */
export const useStarterVotes = () => {
  const queryClient = useQueryClient();
  const userId = useSession().user?.id;
  const queryKey = onboardingKeys.starterVotes(userId ?? "");

  const query = useQuery({
    queryKey,
    queryFn: () => loadStarterVotes(userId ?? ""),
    enabled: Boolean(userId),
    // The queue only changes through votes on this screen; a background
    // refetch mid-flow would add nothing.
    staleTime: Infinity,
  });

  const advance = (eventId: string) => {
    const next = queryClient.setQueryData<StarterVotes>(queryKey, (old) =>
      old ? markStarterEventAnswered(old, eventId) : old,
    );
    if (next && next.events.length === 0) router.push("/onboarding/location");
  };

  const vote = useMutation({
    mutationKey: onboardingKeys.castStarterVote(),
    mutationFn: ({ eventId, sideId }: VoteVariables) =>
      castVote(eventId, sideId),
    onSuccess: (_results, { eventId }) => advance(eventId),
    onError: (error, { eventId }) => {
      const reason = toVoteErrorReason(error);
      if (reason === "alreadyVoted" || reason === "closed") advance(eventId);
    },
  });

  const reason = vote.error ? toVoteErrorReason(vote.error) : null;
  const hasVoteError =
    reason !== null && reason !== "alreadyVoted" && reason !== "closed";

  const data = query.data;

  return {
    event: data?.events[0] ?? null,
    progress: data ? getStarterProgress(data) : null,
    isDone: data ? data.events.length === 0 : false,
    isLoading: query.isPending,
    isError: query.isError,
    retry: () => void query.refetch(),
    vote: (sideId: string) => {
      const eventId = data?.events[0]?.id;
      if (!eventId || vote.isPending) return;
      vote.mutate({ eventId, sideId });
    },
    votingSideId: vote.isPending ? vote.variables.sideId : null,
    hasVoteError,
    goNext: () => router.push("/onboarding/location"),
  };
};

import { z } from "zod";

/** Reasons `cast_vote` raises that the user can act on or should see. */
export type VoteErrorReason =
  | "alreadyVoted"
  | "closed"
  | "onboardingRequired"
  | "unknown";

const errorWithMessage = z.object({ message: z.string() });

const REASON_BY_MESSAGE: Record<string, VoteErrorReason> = {
  already_voted: "alreadyVoted",
  voting_closed: "closed",
  onboarding_required: "onboardingRequired",
};

/** Maps an error thrown by the vote RPC to a user-facing reason. */
export const toVoteErrorReason = (error: unknown): VoteErrorReason => {
  const parsed = errorWithMessage.safeParse(error);
  if (!parsed.success) return "unknown";
  return REASON_BY_MESSAGE[parsed.data.message] ?? "unknown";
};

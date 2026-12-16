import type { EventResults, SideResult, SideResultRow } from "../types";

/** Card-ready vote results ordered by `position`, with the total vote count. */
export const toEventResults = (
  rows: readonly SideResultRow[],
): EventResults => {
  const sides = [...rows]
    .sort(
      (a, b) => a.position - b.position || a.side_id.localeCompare(b.side_id),
    )
    .map((row) => ({
      sideId: row.side_id,
      name: row.name,
      voteCount: Number(row.vote_count),
      percentage: Number(row.percentage),
      isMyVote: row.is_my_vote,
    }));

  return {
    sides,
    totalVotes: sides.reduce((sum, side) => sum + side.voteCount, 0),
  };
};

/**
 * The side with the most votes. `null` when nobody has voted or the lead is
 * shared.
 */
export const getWinningSideId = (
  sides: readonly Pick<SideResult, "sideId" | "voteCount">[],
): string | null => {
  let winner: Pick<SideResult, "sideId" | "voteCount"> | null = null;
  let isTie = false;
  for (const side of sides) {
    if (!winner || side.voteCount > winner.voteCount) {
      winner = side;
      isTie = false;
    } else if (side.voteCount === winner.voteCount) {
      isTie = true;
    }
  }
  if (!winner || winner.voteCount === 0 || isTie) return null;
  return winner.sideId;
};

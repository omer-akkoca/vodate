import type { EventResults, SideResultRow } from "../types";

/** Card-ready vote results ordered by `position`, with the total vote count. */
export const toEventResults = (
  rows: readonly SideResultRow[],
): EventResults => {
  const sides = [...rows]
    .sort(
      (a, b) =>
        a.position - b.position || a.side_id.localeCompare(b.side_id),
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

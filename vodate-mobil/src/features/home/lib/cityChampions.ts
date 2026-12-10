import type { CityChampion, CityChampionRow, CityChampions } from "../types";

const toChampion = (row: CityChampionRow): CityChampion => ({
  provinceId: row.province_id,
  userId: row.user_id,
  username: row.username ?? "",
  displayName: row.display_name?.trim() || null,
  avatarUrl: row.avatar_url || null,
  score: row.score,
  isMe: row.is_me,
});

/** RPC rows → champions keyed by province (the first row wins a duplicate). */
export const toCityChampions = (
  rows: readonly CityChampionRow[],
): CityChampions => {
  const champions = new Map<number, CityChampion>();
  for (const row of rows) {
    if (!champions.has(row.province_id)) {
      champions.set(row.province_id, toChampion(row));
    }
  }
  return champions;
};

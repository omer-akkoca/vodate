import { toMatch } from "../matches";

describe("toMatch", () => {
  it("maps a find_matches row", () => {
    expect(
      toMatch({
        user_id: "u1",
        username: "ayse",
        avatar_url: null,
        overall_pct: 62.4,
        total_common: 12,
        category_stats: [{ slug: "iliski", common: 5, same: 4, pct: 80 }],
      }),
    ).toEqual({
      userId: "u1",
      username: "ayse",
      avatarUrl: null,
      overallPct: 62.4,
      totalCommon: 12,
      categoryStats: [{ slug: "iliski", common: 5, same: 4, pct: 80 }],
    });
  });

  it("treats missing category stats as empty", () => {
    expect(
      toMatch({
        user_id: "u1",
        username: "ayse",
        avatar_url: null,
        overall_pct: 0,
        total_common: 0,
        category_stats: null,
      }).categoryStats,
    ).toEqual([]);
  });
});

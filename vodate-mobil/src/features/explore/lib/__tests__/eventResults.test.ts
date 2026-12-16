import { getWinningSideId } from "../eventResults";

const side = (sideId: string, voteCount: number) => ({ sideId, voteCount });

describe("getWinningSideId", () => {
  it("returns the side with the most votes", () => {
    expect(getWinningSideId([side("a", 3), side("b", 7)])).toBe("b");
  });

  it("works with more than two sides", () => {
    expect(getWinningSideId([side("a", 2), side("b", 5), side("c", 4)])).toBe(
      "b",
    );
  });

  it("returns null when the lead is shared", () => {
    expect(getWinningSideId([side("a", 4), side("b", 4)])).toBeNull();
    expect(
      getWinningSideId([side("a", 1), side("b", 4), side("c", 4)]),
    ).toBeNull();
  });

  it("keeps the leader when a lower tie follows", () => {
    expect(getWinningSideId([side("a", 5), side("b", 2), side("c", 2)])).toBe(
      "a",
    );
  });

  it("returns null without votes", () => {
    expect(getWinningSideId([side("a", 0), side("b", 0)])).toBeNull();
    expect(getWinningSideId([])).toBeNull();
  });
});

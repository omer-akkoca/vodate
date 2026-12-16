import {
  AGE_SERVER_MAX,
  AGE_SLIDER_MAX,
  defaultMatchFilters,
  getNextMatchesPage,
  hasThreshold,
  isMatchGender,
  MATCHES_PAGE_SIZE,
  toFindMatchesParams,
  toThreshold,
} from "../matchFilters";
import type { Match, MatchFilters } from "../../types";

const filters = (overrides: Partial<MatchFilters> = {}): MatchFilters => ({
  ...defaultMatchFilters,
  ...overrides,
});

const page = (size: number): Match[] =>
  Array.from({ length: size }, (_, i) => ({
    userId: String(i),
    username: `u${i}`,
    avatarUrl: null,
    overallPct: 50,
    totalCommon: 3,
    categoryStats: [],
  }));

describe("toThreshold", () => {
  it.each([
    [0, 0],
    [79.6, 80],
    [-3, 0],
    [140, 100],
  ])("%p → %p", (input, expected) => {
    expect(toThreshold(input)).toBe(expected);
  });
});

describe("hasThreshold", () => {
  it("is false with no or only zero thresholds", () => {
    expect(hasThreshold(filters())).toBe(false);
    expect(hasThreshold(filters({ thresholds: { iliski: 0 } }))).toBe(false);
  });

  it("is true with any threshold above 0", () => {
    expect(hasThreshold(filters({ thresholds: { iliski: 1 } }))).toBe(true);
  });
});

describe("toFindMatchesParams", () => {
  it("sends only thresholds above 0", () => {
    const params = toFindMatchesParams(
      filters({ thresholds: { iliski: 80, "evlilik-aile": 68, spor: 0 } }),
      0,
    );
    expect(params.p_thresholds).toEqual({ iliski: 80, "evlilik-aile": 68 });
  });

  it("keeps the server's gender order", () => {
    const params = toFindMatchesParams(
      filters({ genders: ["male", "female"] }),
      0,
    );
    expect(params.p_genders).toEqual(["female", "male"]);
  });

  it("maps the slider's top stop to the server maximum", () => {
    expect(
      toFindMatchesParams(filters({ maxAge: AGE_SLIDER_MAX }), 0).p_max_age,
    ).toBe(AGE_SERVER_MAX);
    expect(toFindMatchesParams(filters({ maxAge: 40 }), 0).p_max_age).toBe(40);
  });

  it("passes min age and page through", () => {
    const params = toFindMatchesParams(filters({ minAge: 25 }), 3);
    expect(params.p_min_age).toBe(25);
    expect(params.p_page).toBe(3);
  });
});

describe("getNextMatchesPage", () => {
  it("returns the next page index after a full page", () => {
    const pages = [page(MATCHES_PAGE_SIZE), page(MATCHES_PAGE_SIZE)];
    expect(getNextMatchesPage(pages[1], pages)).toBe(2);
  });

  it("stops after a short page", () => {
    const pages = [page(MATCHES_PAGE_SIZE), page(4)];
    expect(getNextMatchesPage(pages[1], pages)).toBeUndefined();
    expect(getNextMatchesPage(page(0), [page(0)])).toBeUndefined();
  });
});

describe("isMatchGender", () => {
  it.each([
    ["female", true],
    ["male", true],
    ["other", false],
    ["x", false],
  ])("%p → %p", (value, expected) => {
    expect(isMatchGender(value)).toBe(expected);
  });
});

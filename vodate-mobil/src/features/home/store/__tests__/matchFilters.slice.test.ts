import { defaultMatchFilters } from "../../lib/matchFilters";
import {
  matchFiltersActions as actions,
  matchFiltersReducer as reducer,
  parseMatchFilters,
} from "../matchFilters.slice";

jest.mock("@src/features/auth", () => {
  const { createAction } = jest.requireActual("@reduxjs/toolkit");
  return {
    authActions: {
      signedOut: createAction("auth/signedOut"),
      sessionChanged: createAction("auth/sessionChanged"),
    },
  };
});

describe("matchFilters slice", () => {
  it("sets thresholds and removes them at 0", () => {
    let state = reducer(
      undefined,
      actions.thresholdChanged({ slug: "iliski", value: 79.6 }),
    );
    expect(state.thresholds).toEqual({ iliski: 80 });
    state = reducer(
      state,
      actions.thresholdChanged({ slug: "iliski", value: 0 }),
    );
    expect(state.thresholds).toEqual({});
  });

  it("toggles genders but keeps at least one", () => {
    let state = reducer(
      { ...defaultMatchFilters, genders: ["female", "male"] },
      actions.genderToggled("male"),
    );
    expect(state.genders).toEqual(["female"]);
    state = reducer(state, actions.genderToggled("female"));
    expect(state.genders).toEqual(["female"]);
    state = reducer(state, actions.genderToggled("male"));
    expect(state.genders).toEqual(["female", "male"]);
  });

  it("clamps and orders the age range", () => {
    const state = reducer(
      undefined,
      actions.ageRangeChanged({ min: 70, max: 10 }),
    );
    expect(state.minAge).toBe(18);
    expect(state.maxAge).toBe(65);
    const swapped = reducer(
      undefined,
      actions.ageRangeChanged({ min: 40, max: 30 }),
    );
    expect([swapped.minAge, swapped.maxAge]).toEqual([30, 40]);
  });

  it("resets", () => {
    const changed = reducer(
      undefined,
      actions.thresholdChanged({ slug: "iliski", value: 50 }),
    );
    expect(reducer(changed, actions.reset())).toEqual(defaultMatchFilters);
  });
});

describe("parseMatchFilters", () => {
  it("accepts valid filters", () => {
    const filters = {
      thresholds: { iliski: 80 },
      genders: ["male"],
      minAge: 20,
      maxAge: 65,
    };
    expect(parseMatchFilters(filters)).toEqual(filters);
  });

  it('drops the retired "other" gender', () => {
    expect(
      parseMatchFilters({ ...defaultMatchFilters, genders: ["other", "male"] })
        ?.genders,
    ).toEqual(["male"]);
  });

  it.each([
    ['only "other"', { ...defaultMatchFilters, genders: ["other"] }],
    ["min above max", { ...defaultMatchFilters, minAge: 40, maxAge: 30 }],
    ["no genders", { ...defaultMatchFilters, genders: [] }],
    ["unknown gender", { ...defaultMatchFilters, genders: ["x"] }],
    [
      "threshold out of range",
      { ...defaultMatchFilters, thresholds: { a: 101 } },
    ],
    ["garbage", "nope"],
  ])("rejects %s", (_, raw) => {
    expect(parseMatchFilters(raw)).toBeNull();
  });
});

describe("applied", () => {
  it("replaces the filters", () => {
    const next = {
      thresholds: { iliski: 70 },
      genders: ["male" as const],
      minAge: 22,
      maxAge: 40,
    };
    expect(reducer(defaultMatchFilters, actions.applied(next))).toEqual(next);
  });
});

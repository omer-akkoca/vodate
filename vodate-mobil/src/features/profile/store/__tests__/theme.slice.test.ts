import {
  parseThemeState,
  themeActions as actions,
  themeReducer as reducer,
} from "../theme.slice";

describe("theme slice", () => {
  it("follows the system by default", () => {
    expect(reducer(undefined, { type: "init" })).toEqual({
      preference: "system",
    });
  });

  it("stores the chosen preference", () => {
    const state = reducer(undefined, actions.preferenceChanged("dark"));
    expect(state.preference).toBe("dark");
  });

  it("parses stored state and rejects invalid values", () => {
    expect(parseThemeState({ preference: "light" })).toEqual({
      preference: "light",
    });
    expect(parseThemeState({ preference: "blue" })).toBeNull();
    expect(parseThemeState(null)).toBeNull();
  });
});

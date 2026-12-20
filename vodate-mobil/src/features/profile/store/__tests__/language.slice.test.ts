import {
  languageActions as actions,
  languageReducer as reducer,
  parseLanguageState,
} from "../language.slice";

describe("language slice", () => {
  it("follows the system by default", () => {
    expect(reducer(undefined, { type: "init" })).toEqual({
      preference: "system",
    });
  });

  it("stores the chosen preference", () => {
    const state = reducer(undefined, actions.preferenceChanged("en"));
    expect(state.preference).toBe("en");
  });

  it("parses stored state and rejects invalid values", () => {
    expect(parseLanguageState({ preference: "tr" })).toEqual({
      preference: "tr",
    });
    expect(parseLanguageState({ preference: "de" })).toBeNull();
    expect(parseLanguageState(null)).toBeNull();
  });
});

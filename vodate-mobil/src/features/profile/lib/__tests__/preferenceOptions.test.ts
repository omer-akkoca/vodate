import {
  LANGUAGE_OPTIONS,
  optionFromId,
  optionId,
  THEME_OPTIONS,
} from "../preferenceOptions";

describe("preferenceOptions", () => {
  it("round-trips every option through its id", () => {
    for (const options of [THEME_OPTIONS, LANGUAGE_OPTIONS] as const) {
      for (const value of options) {
        expect(
          optionFromId<string>(options, optionId<string>(options, value)),
        ).toBe(value);
      }
    }
  });

  it("lists system first", () => {
    expect(optionId(THEME_OPTIONS, "system")).toBe(0);
    expect(optionId(LANGUAGE_OPTIONS, "system")).toBe(0);
  });

  it("returns null for an unknown id", () => {
    expect(optionFromId(THEME_OPTIONS, 99)).toBeNull();
    expect(optionFromId(THEME_OPTIONS, -1)).toBeNull();
  });
});

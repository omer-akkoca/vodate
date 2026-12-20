import { resolveLanguagePreference } from "../resolveLanguagePreference";

describe("resolveLanguagePreference", () => {
  it("uses the chosen language regardless of the device", () => {
    expect(resolveLanguagePreference("en", ["tr"])).toBe("en");
    expect(resolveLanguagePreference("tr", ["en"])).toBe("tr");
  });

  it("follows the device languages for system", () => {
    expect(resolveLanguagePreference("system", ["de", "en"])).toBe("en");
  });

  it("falls back to Turkish when no device language is supported", () => {
    expect(resolveLanguagePreference("system", ["de", null])).toBe("tr");
  });
});

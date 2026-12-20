import {
  parsePushPromptState,
  pushPromptActions as actions,
  pushPromptReducer as reducer,
} from "../pushPrompt.slice";

describe("pushPrompt slice", () => {
  it("starts not prompted", () => {
    expect(reducer(undefined, { type: "init" })).toEqual({
      hasPrompted: false,
    });
  });

  it("remembers the prompt", () => {
    expect(reducer(undefined, actions.prompted()).hasPrompted).toBe(true);
  });

  it("parses stored state and rejects invalid values", () => {
    expect(parsePushPromptState({ hasPrompted: true })).toEqual({
      hasPrompted: true,
    });
    expect(parsePushPromptState({ hasPrompted: "yes" })).toBeNull();
    expect(parsePushPromptState(undefined)).toBeNull();
  });
});

import {
  onboardingActions as actions,
  onboardingReducer as reducer,
  parseOnboardingState,
  type OnboardingState,
} from "../onboarding.slice";

jest.mock("@src/features/auth", () => {
  const { createAction } = jest.requireActual("@reduxjs/toolkit");
  return {
    authActions: {
      signedOut: createAction("auth/signedOut"),
      sessionChanged: createAction("auth/sessionChanged"),
    },
  };
});

const { authActions } = jest.requireMock("@src/features/auth");

const filled: OnboardingState = {
  gender: "female",
  birthDate: "1995-04-12",
  profileInfo: {
    avatarUri: "file:///cache/ImagePicker/a.jpg",
    displayName: "Ayşe Yılmaz",
    username: "ayse",
  },
  provinceId: 34,
  districtId: null,
};

const empty: OnboardingState = {
  gender: null,
  birthDate: null,
  profileInfo: null,
  provinceId: null,
  districtId: null,
};

describe("parseOnboardingState", () => {
  it("accepts a stored draft after a JSON round trip", () => {
    expect(parseOnboardingState(JSON.parse(JSON.stringify(filled)))).toEqual(
      filled,
    );
  });

  it("accepts an empty draft", () => {
    expect(parseOnboardingState(empty)).toEqual(empty);
  });

  it("rejects an unknown gender", () => {
    expect(parseOnboardingState({ ...filled, gender: "x" })).toBeNull();
  });

  it("rejects a malformed birth date", () => {
    expect(
      parseOnboardingState({ ...filled, birthDate: "12.04.1995" }),
    ).toBeNull();
  });

  it("rejects a partial profile", () => {
    expect(
      parseOnboardingState({ ...filled, profileInfo: { username: "ayse" } }),
    ).toBeNull();
  });

  it("rejects non-objects", () => {
    expect(parseOnboardingState(null)).toBeNull();
    expect(parseOnboardingState("draft")).toBeNull();
  });
});

describe("onboardingReducer reset", () => {
  it("clears a restored draft on sign-out", () => {
    expect(reducer(filled, authActions.signedOut())).toEqual(empty);
  });

  it("clears a restored draft when the session is lost", () => {
    expect(reducer(filled, authActions.sessionChanged(null))).toEqual(empty);
  });

  it("keeps the draft when the session is refreshed", () => {
    expect(reducer(filled, authActions.sessionChanged({ user: {} }))).toBe(
      filled,
    );
  });

  it("clears the draft after onboarding completes", () => {
    expect(reducer(filled, actions.reset())).toEqual(empty);
  });
});

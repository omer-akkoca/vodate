import { profileInfoSchema } from "../profileInfo.schema";

const valid = {
  avatarUri: "file:///avatar.jpg",
  displayName: "  Ada Lovelace ",
  username: " Ada_99. ",
};

const errorsOf = (input: Partial<typeof valid>) => {
  const result = profileInfoSchema.safeParse({ ...valid, ...input });
  return result.success ? [] : result.error.issues.map((i) => i.message);
};

describe("profileInfoSchema", () => {
  it("trims the display name and normalizes the username", () => {
    expect(profileInfoSchema.parse(valid)).toEqual({
      avatarUri: "file:///avatar.jpg",
      displayName: "Ada Lovelace",
      username: "ada_99.",
    });
  });

  it("requires an avatar", () => {
    expect(errorsOf({ avatarUri: "" })).toEqual([
      "onboarding.profileInfo.errors.avatarRequired",
    ]);
  });

  it.each(["A", " a ", "x".repeat(51)])(
    "rejects display name %j",
    (displayName) => {
      expect(errorsOf({ displayName })).toEqual([
        "onboarding.profileInfo.errors.displayNameLength",
      ]);
    },
  );

  it.each(["ab", "a".repeat(21), "ada-99", "ada 99", "adaş"])(
    "rejects username %j",
    (username) => {
      expect(errorsOf({ username })).toEqual([
        "onboarding.profileInfo.errors.usernameInvalid",
      ]);
    },
  );

  it.each(["abc", "a".repeat(20), "a.b_c9"])("accepts username %j", (u) => {
    expect(errorsOf({ username: u })).toEqual([]);
  });
});

import { signUpSchema } from "../auth.schema";

const valid = {
  email: "user@example.com",
  password: "secret1",
  passwordConfirm: "secret1",
};

const issueAt = (input: unknown, path: string) => {
  const result = signUpSchema.safeParse(input);
  return result.success
    ? undefined
    : result.error.issues.find((issue) => issue.path.join(".") === path)
        ?.message;
};

describe("signUpSchema", () => {
  it("accepts matching passwords", () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects mismatched passwords on passwordConfirm", () => {
    expect(
      issueAt({ ...valid, passwordConfirm: "other12" }, "passwordConfirm"),
    ).toBe("auth.validation.passwordMismatch");
  });

  it("rejects short passwords and invalid emails", () => {
    expect(
      issueAt(
        { ...valid, password: "abc", passwordConfirm: "abc" },
        "password",
      ),
    ).toBe("auth.validation.passwordMin");
    expect(issueAt({ ...valid, email: "nope" }, "email")).toBe(
      "auth.validation.emailInvalid",
    );
  });
});

import { getPillInputHeight } from "../getPillInputHeight";

const LINE = 22;
const MAX_LINES = 4;

describe("getPillInputHeight", () => {
  it("is one line when the value is empty, whatever the old content size", () => {
    expect(getPillInputHeight("", 88, LINE, MAX_LINES)).toBe(LINE);
  });

  it("is one line before the content has been measured", () => {
    expect(getPillInputHeight("hi", null, LINE, MAX_LINES)).toBe(LINE);
  });

  it("follows the content height", () => {
    expect(getPillInputHeight("a\nb", 44, LINE, MAX_LINES)).toBe(44);
  });

  it("never goes below one line", () => {
    expect(getPillInputHeight("a", 10, LINE, MAX_LINES)).toBe(LINE);
  });

  it("stops at the maximum number of lines", () => {
    expect(getPillInputHeight("a\nb\nc\nd\ne", 200, LINE, MAX_LINES)).toBe(
      LINE * MAX_LINES,
    );
  });
});

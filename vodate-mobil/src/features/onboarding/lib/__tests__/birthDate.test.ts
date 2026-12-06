import { fromIsoDate, getMaxBirthDate, toIsoDate } from "../birthDate";

describe("toIsoDate", () => {
  it("formats in local time", () => {
    expect(toIsoDate(new Date(2000, 0, 5), "local")).toBe("2000-01-05");
  });

  it("formats in UTC", () => {
    expect(toIsoDate(new Date(Date.UTC(1999, 11, 31)), "utc")).toBe(
      "1999-12-31",
    );
  });

  it("pads years before 1000", () => {
    expect(toIsoDate(new Date(Date.UTC(999, 0, 1)), "utc")).toBe("0999-01-01");
  });
});

describe("fromIsoDate", () => {
  it("round-trips in both zones", () => {
    expect(toIsoDate(fromIsoDate("1990-02-28", "local"), "local")).toBe(
      "1990-02-28",
    );
    expect(toIsoDate(fromIsoDate("1990-02-28", "utc"), "utc")).toBe(
      "1990-02-28",
    );
  });

  it("returns UTC midnight for utc", () => {
    expect(fromIsoDate("2001-07-15", "utc").toISOString()).toBe(
      "2001-07-15T00:00:00.000Z",
    );
  });
});

describe("getMaxBirthDate", () => {
  it("is today minus 18 years", () => {
    expect(getMaxBirthDate(new Date(2026, 11, 7))).toBe("2008-12-07");
  });

  it("maps Feb 29 to Feb 28 in a non-leap year", () => {
    expect(getMaxBirthDate(new Date(2028, 1, 29))).toBe("2010-02-28");
  });

  it("keeps other month ends as they are", () => {
    expect(getMaxBirthDate(new Date(2026, 0, 31))).toBe("2008-01-31");
    expect(getMaxBirthDate(new Date(2018, 1, 28))).toBe("2000-02-28");
  });
});

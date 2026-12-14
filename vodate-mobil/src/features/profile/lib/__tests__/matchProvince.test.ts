import { matchProvince } from "../matchProvince";

const provinces = [
  { id: 6, name: "Ankara" },
  { id: 34, name: "İstanbul" },
  { id: 35, name: "İzmir" },
];

describe("matchProvince", () => {
  it("matches the geocoder region", () => {
    expect(matchProvince(provinces, ["Ankara", null])?.id).toBe(6);
  });

  it("ignores dotted/dotless I and case differences", () => {
    expect(matchProvince(provinces, ["Istanbul"])?.id).toBe(34);
    expect(matchProvince(provinces, ["IZMIR"])?.id).toBe(35);
  });

  it("falls back to the next candidate", () => {
    expect(matchProvince(provinces, [undefined, "Unknown", "İzmir"])?.id).toBe(
      35,
    );
  });

  it("returns null when nothing matches", () => {
    expect(matchProvince(provinces, ["Berlin", null])).toBeNull();
    expect(matchProvince(provinces, [])).toBeNull();
  });
});

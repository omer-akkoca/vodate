import {
  matchDistrict,
  matchProvince,
  normalizePlaceName,
} from "../matchLocation";

const provinces = [
  { id: 34, name: "İstanbul" },
  { id: 35, name: "İzmir" },
  { id: 81, name: "Düzce" },
  { id: 79, name: "Kilis" },
];

const istanbul = [
  { id: 1, name: "Kadıköy" },
  { id: 2, name: "Şişli" },
  { id: 3, name: "Üsküdar" },
];

const duzce = [
  { id: 10, name: "Merkez" },
  { id: 11, name: "Akçakoca" },
];

describe("normalizePlaceName", () => {
  it("folds Turkish letters and case", () => {
    expect(normalizePlaceName("İSTANBUL")).toBe("istanbul");
    expect(normalizePlaceName("Istanbul")).toBe("istanbul");
    expect(normalizePlaceName("ŞİŞLİ")).toBe("sisli");
    expect(normalizePlaceName("Üsküdar")).toBe("uskudar");
  });

  it("drops administrative suffixes", () => {
    expect(normalizePlaceName("Istanbul Province")).toBe("istanbul");
    expect(normalizePlaceName("Kadıköy İlçesi")).toBe("kadikoy");
    expect(normalizePlaceName("İzmir ili")).toBe("izmir");
  });
});

describe("matchProvince", () => {
  it("matches the first candidate that exists", () => {
    expect(matchProvince(provinces, [null, "Istanbul", "Izmir"])?.id).toBe(34);
  });

  it("returns null when nothing matches", () => {
    expect(matchProvince(provinces, ["Berlin", undefined])).toBeNull();
  });

  it("does not confuse Kilis with ilis-like suffix removal", () => {
    expect(matchProvince(provinces, ["Kilis"])?.id).toBe(79);
  });
});

describe("matchDistrict", () => {
  it("matches with or without Turkish characters", () => {
    expect(matchDistrict(istanbul, ["Kadikoy"], "İstanbul")?.id).toBe(1);
    expect(matchDistrict(istanbul, ["Üsküdar District"], "İstanbul")?.id).toBe(
      3,
    );
  });

  it("maps '<province> Merkez' and the province name to Merkez", () => {
    expect(matchDistrict(duzce, ["Düzce Merkez"], "Düzce")?.id).toBe(10);
    expect(matchDistrict(duzce, ["Düzce"], "Düzce")?.id).toBe(10);
  });

  it("tries later candidates", () => {
    expect(matchDistrict(duzce, ["Unknown", "Akçakoca"], "Düzce")?.id).toBe(11);
  });

  it("returns null when nothing matches", () => {
    expect(matchDistrict(istanbul, ["Moda"], "İstanbul")).toBeNull();
  });
});

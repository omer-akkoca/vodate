import { filterByName } from "../filterByName";

const places = [
  { id: 1, name: "İstanbul" },
  { id: 2, name: "Kadıköy" },
  { id: 3, name: "Çankaya" },
  { id: 4, name: "Isparta" },
];

describe("filterByName", () => {
  it("returns every item for an empty or blank query", () => {
    expect(filterByName(places, "")).toBe(places);
    expect(filterByName(places, "   ")).toBe(places);
  });

  it("matches without Turkish letters", () => {
    expect(filterByName(places, "istanbul").map((p) => p.id)).toEqual([1]);
    expect(filterByName(places, "kadikoy").map((p) => p.id)).toEqual([2]);
    expect(filterByName(places, "cank").map((p) => p.id)).toEqual([3]);
  });

  it("matches with Turkish letters and any case", () => {
    expect(filterByName(places, "İST").map((p) => p.id)).toEqual([1]);
    expect(filterByName(places, "KADIKÖY").map((p) => p.id)).toEqual([2]);
  });

  it("matches anywhere in the name", () => {
    expect(filterByName(places, "par").map((p) => p.id)).toEqual([4]);
  });

  it("returns an empty list when nothing matches", () => {
    expect(filterByName(places, "zzz")).toEqual([]);
  });
});

import { turkishGenitive } from "../turkishGenitive";

describe("turkishGenitive", () => {
  it.each([
    ["İstanbul", "İstanbul'un"],
    ["Çorum", "Çorum'un"],
    ["Iğdır", "Iğdır'ın"],
    ["Afyonkarahisar", "Afyonkarahisar'ın"],
    ["İzmir", "İzmir'in"],
    ["Kırşehir", "Kırşehir'in"],
    ["Bingöl", "Bingöl'ün"],
    ["Düzce", "Düzce'nin"],
    ["Ankara", "Ankara'nın"],
    ["Ordu", "Ordu'nun"],
    ["Rize", "Rize'nin"],
    ["Muş", "Muş'un"],
  ])("%s → %s", (name, expected) => {
    expect(turkishGenitive(name)).toBe(expected);
  });

  it("trims surrounding whitespace", () => {
    expect(turkishGenitive(" Van ")).toBe("Van'ın");
  });

  it("returns a name without vowels unchanged", () => {
    expect(turkishGenitive("XYZ")).toBe("XYZ");
  });
});

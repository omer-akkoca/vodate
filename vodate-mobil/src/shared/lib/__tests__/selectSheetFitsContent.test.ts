import {
  FIT_CONTENT_MAX_ITEMS,
  isFitContentParam,
  selectSheetFitsContent,
} from "../selectSheetFitsContent";

const itemsOf = (count: number) =>
  Array.from({ length: count }, (_, id) => ({ id, name: `Item ${id}` }));

describe("selectSheetFitsContent", () => {
  it("fits a short, loaded list without search", () => {
    expect(
      selectSheetFitsContent({
        items: itemsOf(3),
        isLoading: false,
        searchable: false,
      }),
    ).toBe(true);
  });

  it("fits a list of exactly the max length", () => {
    expect(
      selectSheetFitsContent({
        items: itemsOf(FIT_CONTENT_MAX_ITEMS),
        isLoading: false,
        searchable: false,
      }),
    ).toBe(true);
  });

  it("doesn't fit a longer list", () => {
    expect(
      selectSheetFitsContent({
        items: itemsOf(FIT_CONTENT_MAX_ITEMS + 1),
        isLoading: false,
        searchable: false,
      }),
    ).toBe(false);
  });

  it("doesn't fit a searchable list", () => {
    expect(
      selectSheetFitsContent({
        items: itemsOf(3),
        isLoading: false,
        searchable: true,
      }),
    ).toBe(false);
  });

  it("doesn't fit while loading", () => {
    expect(
      selectSheetFitsContent({
        items: [],
        isLoading: true,
        searchable: false,
      }),
    ).toBe(false);
  });
});

describe("isFitContentParam", () => {
  it("is true only for fit=1", () => {
    expect(isFitContentParam({ id: "a", fit: "1" })).toBe(true);
    expect(isFitContentParam({ id: "a", fit: "0" })).toBe(false);
    expect(isFitContentParam({ id: "a" })).toBe(false);
    expect(isFitContentParam(undefined)).toBe(false);
  });
});

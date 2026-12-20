import type { SelectSheetRequest } from "./selectSheetStore";

/** Longest list that still opens the sheet at its content height. */
export const FIT_CONTENT_MAX_ITEMS = 6;

/**
 * Whether `/select-sheet` should open at its content height instead of 75%.
 * Only for short, loaded lists without search: the compact sheet doesn't
 * scroll, and its height is fixed when it opens.
 */
export const selectSheetFitsContent = ({
  items,
  isLoading,
  searchable,
}: Pick<SelectSheetRequest, "items" | "isLoading" | "searchable">) =>
  !searchable && !isLoading && items.length <= FIT_CONTENT_MAX_ITEMS;

/** Reads the `fit` route param `useSelectSheetOpener` pushes. */
export const isFitContentParam = (params: unknown) =>
  typeof params === "object" &&
  params !== null &&
  "fit" in params &&
  params.fit === "1";

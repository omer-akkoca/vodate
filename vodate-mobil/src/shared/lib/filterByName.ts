import { normalizeSearchText } from "./normalizeSearchText";

/**
 * Items whose name contains `query`, ignoring case, Turkish letters and
 * diacritics ("kadikoy" finds "Kadıköy"). An empty query returns all items.
 */
export const filterByName = <T extends { name: string }>(
  items: readonly T[],
  query: string,
): readonly T[] => {
  const needle = normalizeSearchText(query);
  if (!needle) return items;
  return items.filter((item) =>
    normalizeSearchText(item.name).includes(needle),
  );
};

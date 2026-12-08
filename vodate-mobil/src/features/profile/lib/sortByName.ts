/** Sorts places alphabetically in Turkish order (Ç after C, İ after I, …). */
export const sortByName = <T extends { name: string }>(items: readonly T[]) =>
  [...items].sort((a, b) => a.name.localeCompare(b.name, "tr"));

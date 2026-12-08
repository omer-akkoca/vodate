import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { filterByName } from "@src/shared/lib/filterByName";
import type { SelectOption } from "@src/shared/lib/selectSheetStore";

export interface SelectSheetSearch {
  query: string;
}

/**
 * State of a select sheet: the search text, the filtered list and the row
 * picked so far. Nothing is saved until the caller's `onSave`.
 */
export const useSelectSheet = (
  items: readonly SelectOption[],
  initialId: number | null,
) => {
  const { control } = useForm<SelectSheetSearch>({
    defaultValues: { query: "" },
  });
  const query = useWatch({ control, name: "query" });
  const [selectedId, setSelectedId] = useState<number | null>(initialId);

  return {
    control,
    items: filterByName(items, query),
    selectedId,
    select: setSelectedId,
  };
};

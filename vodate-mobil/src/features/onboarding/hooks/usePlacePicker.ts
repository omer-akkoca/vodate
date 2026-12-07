import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { filterByName } from "../lib/filterByName";
import type { Place } from "../types";

export interface PlaceSearch {
  query: string;
}

/**
 * State of a province/district sheet: the search text, the filtered list and
 * the row picked so far. Nothing is saved until the caller's `onSave`.
 */
export const usePlacePicker = (
  places: readonly Place[],
  initialId: number | null,
) => {
  const { control } = useForm<PlaceSearch>({ defaultValues: { query: "" } });
  const query = useWatch({ control, name: "query" });
  const [selectedId, setSelectedId] = useState<number | null>(initialId);

  return {
    control,
    items: filterByName(places, query),
    selectedId,
    select: setSelectedId,
  };
};

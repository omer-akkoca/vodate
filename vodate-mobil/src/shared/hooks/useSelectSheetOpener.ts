import { router } from "expo-router";
import { useEffect, useId } from "react";

import { selectSheetFitsContent } from "@src/shared/lib/selectSheetFitsContent";
import {
  removeSelectSheetRequest,
  setSelectSheetRequest,
  type SelectSheetRequest,
} from "@src/shared/lib/selectSheetStore";

/**
 * Registers a select request for the `/select-sheet` route while the caller is
 * mounted and returns `open`. The sheet reads the latest request, so a list
 * that loads while it's open shows up.
 */
export const useSelectSheetOpener = ({
  title,
  items,
  isLoading,
  searchable,
  value,
  onChange,
}: SelectSheetRequest) => {
  const id = useId();

  useEffect(() => {
    setSelectSheetRequest(id, {
      title,
      items,
      isLoading,
      searchable,
      value,
      onChange,
    });
  }, [id, title, items, isLoading, searchable, value, onChange]);

  useEffect(() => () => removeSelectSheetRequest(id), [id]);

  return {
    open: () => {
      const fit = selectSheetFitsContent({ items, isLoading, searchable });
      router.push({
        pathname: "/select-sheet",
        params: { id, fit: fit ? "1" : "0" },
      });
    },
  };
};

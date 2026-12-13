import { useQuery } from "@tanstack/react-query";

import { getProvinces } from "../api/profile.api";
import { sortByName } from "../lib/sortByName";
import { placeKeys } from "./queryKeys";

/** Static reference data; never refetched during a session. */
const STATIC = { staleTime: Infinity, gcTime: Infinity } as const;

export const provincesQuery = {
  queryKey: placeKeys.provinces(),
  queryFn: async () => sortByName(await getProvinces()),
  ...STATIC,
};

/** Provinces, alphabetical (Turkish). */
export const useProvinces = () => useQuery(provincesQuery);

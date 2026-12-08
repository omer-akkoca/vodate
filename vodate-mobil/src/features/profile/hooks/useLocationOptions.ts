import { skipToken, useQuery } from "@tanstack/react-query";

import { getDistricts, getProvinces } from "../api/profile.api";
import { sortByName } from "../lib/sortByName";
import { placeKeys } from "./queryKeys";

/** Static reference data; never refetched during a session. */
const STATIC = { staleTime: Infinity, gcTime: Infinity } as const;

const fetchDistricts = async (provinceId: number) =>
  sortByName(await getDistricts(provinceId));

export const provincesQuery = {
  queryKey: placeKeys.provinces(),
  queryFn: async () => sortByName(await getProvinces()),
  ...STATIC,
};

export const districtsQuery = (provinceId: number) => ({
  queryKey: placeKeys.districts(provinceId),
  queryFn: () => fetchDistricts(provinceId),
  ...STATIC,
});

/** Provinces, alphabetical (Turkish). */
export const useProvinces = () => useQuery(provincesQuery);

/** Districts of the selected province; idle until one is selected. */
export const useDistricts = (provinceId: number | null) =>
  useQuery({
    queryKey: placeKeys.districts(provinceId ?? 0),
    queryFn: provinceId === null ? skipToken : () => fetchDistricts(provinceId),
    ...STATIC,
  });

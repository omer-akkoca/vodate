import type { FindMatchesParams, Gender, Match, MatchFilters } from "../types";

export const THRESHOLD_MAX = 100;
export const AGE_SLIDER_MIN = 18;
/** The slider's last stop, shown as "65+" and sent as `AGE_SERVER_MAX`. */
export const AGE_SLIDER_MAX = 65;
/** Upper bound `find_matches` accepts. */
export const AGE_SERVER_MAX = 120;
/** `find_matches` returns this many rows per page. */
export const MATCHES_PAGE_SIZE = 10;

/** Genders the match filter offers, in the server's enum order. */
export const ALL_GENDERS: readonly Gender[] = ["female", "male"];

export const isMatchGender = (value: string): value is Gender =>
  (ALL_GENDERS as readonly string[]).includes(value);

export const defaultMatchFilters: MatchFilters = {
  thresholds: {},
  genders: [...ALL_GENDERS],
  minAge: AGE_SLIDER_MIN,
  maxAge: 35,
};

/** Clamp and round a slider value to a whole threshold (0 = no filter). */
export const toThreshold = (value: number): number =>
  Math.min(THRESHOLD_MAX, Math.max(0, Math.round(value)));

/** `find_matches` needs at least one category with a threshold. */
export const hasThreshold = (filters: MatchFilters): boolean =>
  Object.values(filters.thresholds).some((value) => value > 0);

/** Filters → `find_matches` arguments. Only thresholds above 0 are sent. */
export const toFindMatchesParams = (
  filters: MatchFilters,
  page: number,
): FindMatchesParams => ({
  p_thresholds: Object.fromEntries(
    Object.entries(filters.thresholds).filter(([, value]) => value > 0),
  ),
  // Keep the server's enum order so equal filters give equal query keys.
  p_genders: ALL_GENDERS.filter((gender) => filters.genders.includes(gender)),
  p_min_age: filters.minAge,
  p_max_age: filters.maxAge >= AGE_SLIDER_MAX ? AGE_SERVER_MAX : filters.maxAge,
  p_page: page,
});

/** `undefined` once a page comes back short (that was the last one). */
export const getNextMatchesPage = (
  lastPage: readonly Match[],
  allPages: readonly (readonly Match[])[],
): number | undefined =>
  lastPage.length < MATCHES_PAGE_SIZE ? undefined : allPages.length;

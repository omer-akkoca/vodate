import { normalizePlaceName } from "./normalizePlaceName";

/**
 * Maps a reverse-geocoded address onto rows of `provinces`. Device geocoders
 * differ (language, "İstanbul" vs "Istanbul"), so names are compared after
 * normalization.
 */

interface Named {
  id: number;
  name: string;
}

/** Province whose name equals one of `candidates` (first match wins). */
export const matchProvince = <T extends Named>(
  provinces: readonly T[],
  candidates: readonly (string | null | undefined)[],
): T | null => {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const normalized = normalizePlaceName(candidate);
    const match = provinces.find(
      (province) => normalizePlaceName(province.name) === normalized,
    );
    if (match) return match;
  }
  return null;
};

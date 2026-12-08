import { normalizePlaceName } from "@src/features/profile";

/**
 * Maps a reverse-geocoded address onto rows of `provinces` / `districts`.
 * Device geocoders differ (language, "İstanbul" vs "Istanbul", "Düzce Merkez",
 * "Kadıköy District"), so names are compared after normalization.
 */

interface Named {
  id: number;
  name: string;
}

const findByName = <T extends Named>(
  items: readonly T[],
  candidates: readonly (string | null | undefined)[],
): T | null => {
  for (const candidate of candidates) {
    if (!candidate) continue;
    const normalized = normalizePlaceName(candidate);
    const match = items.find(
      (item) => normalizePlaceName(item.name) === normalized,
    );
    if (match) return match;
  }
  return null;
};

/** Province whose name equals one of `candidates` (first match wins). */
export const matchProvince = <T extends Named>(
  provinces: readonly T[],
  candidates: readonly (string | null | undefined)[],
): T | null => findByName(provinces, candidates);

/**
 * District of `provinceName` matching one of `candidates`. "Düzce Merkez" or
 * a candidate equal to the province itself fall back to the "Merkez" district.
 */
export const matchDistrict = <T extends Named>(
  districts: readonly T[],
  candidates: readonly (string | null | undefined)[],
  provinceName: string,
): T | null => {
  const province = normalizePlaceName(provinceName);
  const expanded = candidates.flatMap((candidate) => {
    if (!candidate) return [];
    const normalized = normalizePlaceName(candidate);
    const withoutProvince = normalized
      .replace(new RegExp(`^${province} `), "")
      .replace(new RegExp(` ${province}$`), "");
    return withoutProvince === province || withoutProvince === ""
      ? [candidate, "Merkez"]
      : [candidate, withoutProvince];
  });
  return findByName(districts, expanded);
};

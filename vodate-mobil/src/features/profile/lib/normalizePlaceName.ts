import { normalizeSearchText } from "@src/shared/lib/normalizeSearchText";

const SUFFIXES = /\b(province|district|ili|ilcesi|il|ilce)\b/g;

/**
 * Lowercase ASCII form of a Turkish place name for comparison: "İstanbul",
 * "Istanbul" and "Istanbul Province" all become "istanbul".
 */
export const normalizePlaceName = (name: string): string =>
  normalizeSearchText(name).replace(SUFFIXES, " ").replace(/\s+/g, " ").trim();

const SUFFIXES = /\b(province|district|ili|ilcesi|il|ilce)\b/g;

/**
 * Lowercase ASCII form of a Turkish place name for comparison: "İstanbul",
 * "Istanbul" and "Istanbul Province" all become "istanbul".
 */
export const normalizePlaceName = (name: string): string =>
  name
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase()
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(SUFFIXES, " ")
    .replace(/\s+/g, " ")
    .trim();

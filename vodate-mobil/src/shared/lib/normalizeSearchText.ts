/**
 * Lowercase ASCII form of Turkish text for search: "İstanbul", "ISTANBUL" and
 * "istanbul" all become "istanbul"; "Kadıköy" becomes "kadikoy".
 */
export const normalizeSearchText = (text: string): string =>
  text
    .replace(/İ/g, "i")
    .replace(/I/g, "ı")
    .toLowerCase()
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

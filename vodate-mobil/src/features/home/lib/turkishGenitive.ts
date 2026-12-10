const VOWELS = "aıoueiöüâîû";

const SUFFIX_BY_VOWEL: Record<string, string> = {
  a: "ın",
  ı: "ın",
  â: "ın",
  o: "un",
  u: "un",
  û: "un",
  e: "in",
  i: "in",
  î: "in",
  ö: "ün",
  ü: "ün",
};

/**
 * A proper noun with the Turkish genitive suffix, after an apostrophe:
 * "İstanbul" → "İstanbul'un", "Ankara" → "Ankara'nın", "Bingöl" → "Bingöl'ün".
 * Follows the last vowel's harmony; a trailing vowel takes the buffer "n".
 */
export const turkishGenitive = (name: string): string => {
  const lower = name.trim().toLocaleLowerCase("tr");
  const letters = [...lower];
  const lastVowel = letters.findLast((letter) => VOWELS.includes(letter));
  if (!lastVowel) return name;
  const buffer = VOWELS.includes(letters.at(-1) ?? "") ? "n" : "";
  return `${name.trim()}'${buffer}${SUFFIX_BY_VOWEL[lastVowel]}`;
};

/** E.164, as `profile_private.phone` requires. */
const E164 = /^\+[1-9][0-9]{7,14}$/;

/**
 * Turns what the user typed into an E.164 number. Turkish local forms are
 * accepted: "0532 123 45 67" and "532 123 45 67" become "+905321234567";
 * "0090…" becomes "+90…". Spaces, dashes, dots and parentheses are ignored.
 *
 * Returns "" for a blank input (no phone) and null when it is not a valid
 * number.
 */
export const normalizePhone = (input: string): string | null => {
  const trimmed = input.trim();
  if (!trimmed) return "";
  const hasPlus = trimmed.startsWith("+");
  const rest = hasPlus ? trimmed.slice(1) : trimmed;
  if (/[^\d\s().-]/.test(rest)) return null;

  const digits = rest.replace(/\D/g, "");

  let e164: string;
  if (hasPlus) e164 = `+${digits}`;
  else if (digits.startsWith("00")) e164 = `+${digits.slice(2)}`;
  else if (digits.length === 11 && digits.startsWith("0"))
    e164 = `+90${digits.slice(1)}`;
  else if (digits.length === 10 && digits.startsWith("5"))
    e164 = `+90${digits}`;
  else return null;

  return E164.test(e164) ? e164 : null;
};

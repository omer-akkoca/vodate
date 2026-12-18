/**
 * Height of a growing multiline input: one line when empty, otherwise its
 * content height kept between one and `maxLines` lines.
 */
export const getPillInputHeight = (
  value: string,
  contentHeight: number | null,
  lineHeight: number,
  maxLines: number,
): number => {
  if (value.length === 0 || contentHeight === null) return lineHeight;
  return Math.min(Math.max(contentHeight, lineHeight), lineHeight * maxLines);
};

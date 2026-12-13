import { useSliderDraft } from "./useSliderDraft";

/** `useSliderDraft` for a min/max pair. */
export const useAgeRangeDraft = (
  min: number,
  max: number,
  onChange: (min: number, max: number) => void,
) => useSliderDraft({ min, max }, (range) => onChange(range.min, range.max));

import { useRef, useState } from "react";

/**
 * Local slider value while dragging; `onCommit` gets the final value when the
 * user lets go. Keeps Redux (and the matches query behind the sheet) from
 * updating on every drag step. Outside the drag the stored `value` is shown,
 * so outside changes (e.g. "Reset") show up immediately.
 */
export const useSliderDraft = <T>(value: T, onCommit: (value: T) => void) => {
  const [dragValue, setDragValue] = useState<{ value: T } | null>(null);
  // Android reports the end of a drag without a value.
  const latest = useRef<{ value: T } | null>(null);

  return {
    draft: dragValue ? dragValue.value : value,
    change: (next: T) => {
      latest.current = { value: next };
      setDragValue({ value: next });
    },
    commit: () => {
      setDragValue(null);
      // A tap without a value change commits nothing.
      if (latest.current) onCommit(latest.current.value);
      latest.current = null;
    },
  };
};

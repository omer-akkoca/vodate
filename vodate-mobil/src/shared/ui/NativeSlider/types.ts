export interface NativeSliderProps {
  value: number;
  min: number;
  max: number;
  /** While dragging. */
  onValueChange: (value: number) => void;
  /** When the user lets go. */
  onCommit: () => void;
  /** The thumb can't go past these (the track still spans `min..max`). */
  lowerLimit?: number;
  upperLimit?: number;
}

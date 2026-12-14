export interface ToggleProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  /** Read by screen readers; pass a translated string. */
  accessibilityLabel?: string;
  testID?: string;
}

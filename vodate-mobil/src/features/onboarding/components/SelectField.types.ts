export interface SelectOption {
  id: number;
  name: string;
}

export interface SelectFieldProps {
  label: string;
  placeholder: string;
  options: readonly SelectOption[];
  selectedId: number | null;
  onChange: (id: number) => void;
  disabled?: boolean;
}

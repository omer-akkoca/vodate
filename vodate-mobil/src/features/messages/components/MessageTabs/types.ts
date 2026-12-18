export interface MessageTabsProps {
  values: string[];
  selectedIndex: number;
  onChange: (index: number) => void;
  testID?: string;
}

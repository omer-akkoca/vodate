import { View } from "react-native";

interface MatchBarProps {
  /** 0–100; `null` draws an empty track. */
  pct: number | null;
}

/** Horizontal bar filled to the agreement percentage. */
export const MatchBar = ({ pct }: MatchBarProps) => (
  <View className="h-1.5 overflow-hidden rounded-full bg-background">
    {pct ? (
      <View
        className="h-full rounded-full bg-primary"
        style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }}
      />
    ) : null}
  </View>
);

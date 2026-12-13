import { Text } from "@src/shared/ui";

import type { TweetTextSegment } from "../types";

interface TweetTextProps {
  segments: readonly TweetTextSegment[];
  onOpenLink: (url: string) => void;
  /** Truncates long tweets; unlimited when omitted. */
  numberOfLines?: number;
}

export const TweetText: React.FC<TweetTextProps> = ({
  segments,
  onOpenLink,
  numberOfLines,
}) => (
  <Text numberOfLines={numberOfLines}>
    {segments.map((segment, index) =>
      segment.kind === "text" ? (
        segment.text
      ) : (
        <Text
          key={index}
          tone="primary"
          accessibilityRole="link"
          onPress={() => onOpenLink(segment.url)}
          suppressHighlighting
        >
          {segment.text}
        </Text>
      ),
    )}
  </Text>
);

import { Text } from "@src/shared/ui";

import type { TweetTextSegment } from "../types";

interface TweetTextProps {
  segments: readonly TweetTextSegment[];
  onOpenLink: (url: string) => void;
}

export const TweetText: React.FC<TweetTextProps> = ({
  segments,
  onOpenLink,
}) => (
  <Text>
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

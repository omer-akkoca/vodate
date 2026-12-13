import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { cn } from "@src/shared/lib/cn";
import { Text } from "@src/shared/ui";

import { useTweetTime } from "../hooks/useTweetTime";
import type { Tweet } from "../types";
import { TweetHeader } from "./TweetHeader";
import { TweetMediaList } from "./TweetMediaList";
import { TweetText } from "./TweetText";

/** Text lines shown in `fill` mode when the tweet has media to make room for. */
const FILL_TEXT_LINES_WITH_MEDIA = 4;

interface TweetCardProps {
  tweet: Tweet;
  onOpenLink: (url: string) => void;
  /**
   * Take the parent's full height: long text is truncated and the media
   * stretches to the space left (for screens that must not scroll).
   */
  fill?: boolean;
}

export const TweetCard: React.FC<TweetCardProps> = ({
  tweet,
  onOpenLink,
  fill = false,
}) => {
  const { t } = useTranslation();
  const time = useTweetTime(tweet.tweetedAt);
  const openTweet = () => onOpenLink(tweet.url);

  return (
    <View
      className={cn(
        "gap-3 rounded-2xl border border-border/30 bg-surface p-4",
        fill && "flex-1",
      )}
    >
      <TweetHeader tweet={tweet} onOpenLink={onOpenLink} />
      <TweetText
        segments={tweet.segments}
        onOpenLink={onOpenLink}
        numberOfLines={
          fill && tweet.media.length > 0
            ? FILL_TEXT_LINES_WITH_MEDIA
            : undefined
        }
      />
      <TweetMediaList tweetId={tweet.id} media={tweet.media} fill={fill} />
      {fill && tweet.media.length === 0 ? <View className="flex-1" /> : null}
      <View className="flex-row items-center justify-between gap-2">
        <Text variant="caption" tone="tertiary">
          {tweet.isEdited
            ? `${time.full} · ${t("explore.tweet.edited")}`
            : time.full}
        </Text>
        <Pressable
          accessibilityRole="link"
          onPress={openTweet}
          hitSlop={8}
          className="self-end"
        >
          <Text variant="label" tone="primary">
            {t("explore.tweet.viewOnX")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

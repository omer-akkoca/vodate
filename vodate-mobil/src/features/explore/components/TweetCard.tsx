import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import { Text } from "@src/shared/ui";

import { useTweetTime } from "../hooks/useTweetTime";
import type { Tweet } from "../types";
import { TweetHeader } from "./TweetHeader";
import { TweetMediaList } from "./TweetMediaList";
import { TweetText } from "./TweetText";

interface TweetCardProps {
  tweet: Tweet;
  onOpenLink: (url: string) => void;
}

/** Embedded tweet; tapping empty space opens the tweet. */
export const TweetCard: React.FC<TweetCardProps> = ({ tweet, onOpenLink }) => {
  const { t } = useTranslation();
  const time = useTweetTime(tweet.tweetedAt);
  const openTweet = () => null; //onOpenLink(tweet.url);

  return (
    <Pressable
      onPress={openTweet}
      className="gap-3 rounded-2xl border border-border/30 bg-surface p-4"
    >
      <TweetHeader tweet={tweet} onOpenLink={onOpenLink} />
      <TweetText segments={tweet.segments} onOpenLink={onOpenLink} />
      <TweetMediaList
        tweetId={tweet.id}
        media={tweet.media}
        onOpenTweet={openTweet}
      />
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
    </Pressable>
  );
};

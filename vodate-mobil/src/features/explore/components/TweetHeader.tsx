import { XIcon } from "@assets/vector/socialIcons";
import { Image } from "expo-image";
import { Pressable, View } from "react-native";

import { useColorScheme } from "@src/core/theme";
import { Text } from "@src/shared/ui";

import { useTweetTime } from "../hooks/useTweetTime";
import { xProfileUrl } from "../lib/xLinks";
import type { Tweet } from "../types";

const AVATAR_SIZE = 40;

interface TweetHeaderProps {
  tweet: Tweet;
  onOpenLink: (url: string) => void;
}

export const TweetHeader = ({ tweet, onOpenLink }: TweetHeaderProps) => {
  const { colors } = useColorScheme();
  const time = useTweetTime(tweet.tweetedAt);
  const profileUrl = xProfileUrl(tweet.authorUsername);
  const openProfile = () => onOpenLink(profileUrl);
  const displayName = tweet.authorName ?? tweet.authorUsername;

  return (
    <View className="flex-row items-start gap-3">
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={displayName}
        onPress={openProfile}
      >
        <View className="overflow-hidden rounded-full bg-border/20">
          <Image
            source={tweet.authorAvatar ? { uri: tweet.authorAvatar } : null}
            recyclingKey={tweet.id}
            contentFit="cover"
            transition={150}
            style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
          />
        </View>
      </Pressable>

      <View className="flex-1">
        <Text
          variant="label"
          numberOfLines={1}
          onPress={openProfile}
          suppressHighlighting
        >
          {displayName}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          <Text
            variant="caption"
            tone="secondary"
            onPress={openProfile}
            suppressHighlighting
          >
            @{tweet.authorUsername}
          </Text>
          {" · "}
          <Text
            variant="caption"
            tone="secondary"
            onPress={() => onOpenLink(tweet.url)}
            suppressHighlighting
          >
            {time.short}
          </Text>
        </Text>
      </View>

      <XIcon size={18} color={colors.foreground} />
    </View>
  );
};

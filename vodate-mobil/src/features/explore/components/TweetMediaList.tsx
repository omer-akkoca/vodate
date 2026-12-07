import { Image } from "expo-image";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, View, type ViewStyle } from "react-native";

import {
  getMediaAspectRatio,
  getMediaRowHeight,
  MEDIA_ROW_ITEM_WIDTH_RATIO,
} from "../lib/tweetMedia";
import type { TweetMedia } from "../types";
import { TweetVideo } from "./TweetVideo";

interface TweetMediaListProps {
  tweetId: string;
  media: readonly TweetMedia[];
  onOpenTweet: () => void;
}

interface MediaItemProps {
  tweetId: string;
  item: TweetMedia;
  style: ViewStyle;
  onOpenTweet: () => void;
}

const BOX_CLASS = "overflow-hidden rounded-xl bg-black/5";

const MediaItem: React.FC<MediaItemProps> = ({
  tweetId,
  item,
  style,
  onOpenTweet,
}) => {
  const { t } = useTranslation();

  if (item.kind === "video" && item.videoUri) {
    return (
      <View className={BOX_CLASS} style={style}>
        <TweetVideo
          key={item.videoUri}
          uri={item.videoUri}
          coverUri={item.imageUri}
          style={{ flex: 1 }}
        />
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("explore.tweet.openPhoto")}
      onPress={onOpenTweet}
      className={BOX_CLASS}
      style={style}
    >
      {item.imageUri ? (
        <Image
          source={{ uri: item.imageUri }}
          recyclingKey={`${tweetId}:${item.key}`}
          contentFit="contain"
          transition={150}
          style={{ flex: 1 }}
        />
      ) : null}
    </Pressable>
  );
};

/**
 * One item: full width, height from its own aspect ratio.
 * Several: side by side in a horizontal row, each 3/4 of the card wide.
 * Nothing is cropped.
 */
export const TweetMediaList = ({
  tweetId,
  media,
  onOpenTweet,
}: TweetMediaListProps) => {
  const [width, setWidth] = useState(0);

  if (media.length === 0) return null;

  if (media.length === 1) {
    const item = media[0];
    return (
      <MediaItem
        tweetId={tweetId}
        item={item}
        style={{
          width: "100%",
          aspectRatio: getMediaAspectRatio(item.aspectRatio),
        }}
        onOpenTweet={onOpenTweet}
      />
    );
  }

  const itemWidth = width * MEDIA_ROW_ITEM_WIDTH_RATIO;
  const rowHeight = getMediaRowHeight(
    itemWidth,
    media.map((item) => item.aspectRatio),
  );

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          decelerationRate="fast"
          snapToInterval={itemWidth + 8}
          contentContainerClassName="gap-2"
        >
          {media.map((item) => (
            <MediaItem
              key={item.key}
              tweetId={tweetId}
              item={item}
              style={{ width: itemWidth, height: rowHeight }}
              onOpenTweet={onOpenTweet}
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
};

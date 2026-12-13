import { Image } from "expo-image";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  ScrollView,
  View,
  type LayoutChangeEvent,
  type ViewStyle,
} from "react-native";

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
  /**
   * Fill the parent's remaining height instead of sizing to the media's
   * aspect ratio (for screens that must not scroll).
   */
  fill?: boolean;
}

interface MediaItemProps {
  tweetId: string;
  item: TweetMedia;
  style: ViewStyle;
}

const BOX_CLASS = "overflow-hidden rounded-xl bg-black/5";

const MediaItem: React.FC<MediaItemProps> = ({ tweetId, item, style }) => {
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

export const TweetMediaList: React.FC<TweetMediaListProps> = ({
  tweetId,
  media,
  fill = false,
}) => {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setSize({ width, height });
  };

  if (media.length === 0) return null;

  if (media.length === 1) {
    const item = media[0];
    return (
      <MediaItem
        tweetId={tweetId}
        item={item}
        style={
          fill
            ? { flex: 1, width: "100%" }
            : {
                width: "100%",
                aspectRatio: getMediaAspectRatio(item.aspectRatio),
              }
        }
      />
    );
  }

  const itemWidth = size.width * MEDIA_ROW_ITEM_WIDTH_RATIO;
  // In `fill` mode the row takes the space it is given; items letterbox.
  const rowHeight = fill
    ? size.height
    : getMediaRowHeight(
        itemWidth,
        media.map((item) => item.aspectRatio),
      );

  return (
    <View onLayout={onLayout} className={fill ? "flex-1" : undefined}>
      {size.width > 0 && rowHeight > 0 ? (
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
            />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
};

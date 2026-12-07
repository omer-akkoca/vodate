import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useVideoPlayer, VideoView } from "expo-video";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View, type ViewStyle } from "react-native";

import { useColorScheme } from "@src/core/theme";

interface TweetVideoProps {
  uri: string;
  coverUri: string | null;
  style: ViewStyle;
}

const Player = ({ uri, style }: { uri: string; style: ViewStyle }) => {
  const player = useVideoPlayer(uri, (instance) => {
    instance.play();
  });

  return (
    <VideoView
      player={player}
      nativeControls
      contentFit="contain"
      style={style}
    />
  );
};

export const TweetVideo: React.FC<TweetVideoProps> = ({
  uri,
  coverUri,
  style,
}) => {
  const { t } = useTranslation();
  const { colors } = useColorScheme();
  const [isActive, setIsActive] = useState(false);

  if (isActive) return <Player uri={uri} style={style} />;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("explore.tweet.playVideo")}
      onPress={() => setIsActive(true)}
      style={style}
    >
      {coverUri ? (
        <Image
          source={{ uri: coverUri }}
          recyclingKey={uri}
          contentFit="contain"
          transition={150}
          style={{ flex: 1 }}
        />
      ) : null}
      <View className="absolute inset-0 items-center justify-center">
        <View className="h-14 w-14 items-center justify-center rounded-full bg-black/60">
          <SymbolView
            name={{ ios: "play.fill", android: "play_arrow" }}
            size={26}
            tintColor={colors["card-foreground"]}
          />
        </View>
      </View>
    </Pressable>
  );
};

import { skipToken, useQuery } from "@tanstack/react-query";
import type { ImageSourcePropType } from "react-native";
import { PixelRatio } from "react-native";

import { renderCircularImage } from "../lib/renderCircularImage";
import { profileKeys } from "./queryKeys";
import { useProfileAvatarUrl } from "./useProfileAvatarUrl";

/**
 * Signed-in user's avatar as a circular tab bar icon of `sizePt` points, or
 * null while it is being rendered, when there is no avatar or rendering failed.
 */
export const useAvatarTabIcon = (
  sizePt: number,
): ImageSourcePropType | null => {
  const avatarUrl = useProfileAvatarUrl();
  const scale = PixelRatio.get();
  const sizePx = Math.round(sizePt * scale);

  const { data } = useQuery({
    queryKey: profileKeys.avatarIcon(avatarUrl ?? "", sizePx),
    queryFn: avatarUrl
      ? () => renderCircularImage(avatarUrl, sizePx)
      : skipToken,
    staleTime: Infinity,
  });

  return data ? { uri: data, width: sizePt, height: sizePt, scale } : null;
};

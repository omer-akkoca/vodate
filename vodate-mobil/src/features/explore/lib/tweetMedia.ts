import type { TweetMedia, TweetMediaRow } from "../types";

export type ResolvePublicUrl = (storagePath: string) => string;

/** Our stored copy when there is one, otherwise X's original URL. */
const pickUri = (
  storagePath: string | null,
  originalUrl: string | null,
  resolvePublicUrl: ResolvePublicUrl,
): string | null => (storagePath ? resolvePublicUrl(storagePath) : originalUrl);

/** Media in `position` order, with the files to show for each item. */
export const toTweetMedia = (
  rows: readonly TweetMediaRow[],
  resolvePublicUrl: ResolvePublicUrl,
): TweetMedia[] =>
  [...rows]
    .sort((a, b) => a.position - b.position)
    .map((row) => {
      const isVideo = row.type !== "photo";
      const fileUri = pickUri(
        row.storage_path,
        row.original_url,
        resolvePublicUrl,
      );
      return {
        key: String(row.position),
        kind: isVideo ? "video" : "photo",
        imageUri: isVideo
          ? pickUri(
              row.thumbnail_storage_path,
              row.original_thumbnail_url,
              resolvePublicUrl,
            )
          : fileUri,
        videoUri: isVideo ? fileUri : null,
        aspectRatio: row.width && row.height ? row.width / row.height : null,
      };
    });

const DEFAULT_ASPECT_RATIO = 16 / 9;

/** Width / height for the media box; unknown sizes fall back to 16:9. */
export const getMediaAspectRatio = (aspectRatio: number | null): number =>
  aspectRatio && aspectRatio > 0 ? aspectRatio : DEFAULT_ASPECT_RATIO;

/** Each item in a multi-media row takes 3/4 of the card's width. */
export const MEDIA_ROW_ITEM_WIDTH_RATIO = 3 / 4;

/**
 * Shared height for a side-by-side media row: tall enough for the
 * tallest item at `itemWidth`, so no item is cropped (shorter ones are
 * letterboxed).
 */
export const getMediaRowHeight = (
  itemWidth: number,
  aspectRatios: readonly (number | null)[],
): number =>
  Math.max(
    0,
    ...aspectRatios.map((ratio) => itemWidth / getMediaAspectRatio(ratio)),
  );

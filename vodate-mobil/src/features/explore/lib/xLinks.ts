const X_ORIGIN = "https://x.com";

export const xProfileUrl = (username: string): string =>
  `${X_ORIGIN}/${encodeURIComponent(username)}`;

export const xHashtagUrl = (tag: string): string =>
  `${X_ORIGIN}/hashtag/${encodeURIComponent(tag)}?src=hashtag_click`;

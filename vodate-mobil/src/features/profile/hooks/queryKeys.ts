export const profileKeys = {
  all: ["profile"] as const,
  detail: (userId: string) => [...profileKeys.all, "detail", userId] as const,
  avatarIcon: (avatarUrl: string, sizePx: number) =>
    [...profileKeys.all, "avatarIcon", avatarUrl, sizePx] as const,
};

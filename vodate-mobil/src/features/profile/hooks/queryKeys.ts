export const profileKeys = {
  all: ["profile"] as const,
  detail: (userId: string) => [...profileKeys.all, "detail", userId] as const,
  private: (userId: string) => [...profileKeys.all, "private", userId] as const,
  avatarIcon: (avatarUrl: string, sizePx: number) =>
    [...profileKeys.all, "avatarIcon", avatarUrl, sizePx] as const,
  update: () => [...profileKeys.all, "update"] as const,
};

/** Province/district reference data; outside `profileKeys.all` so profile invalidation never refetches it. */
export const placeKeys = {
  all: ["places"] as const,
  provinces: () => [...placeKeys.all, "provinces"] as const,
  districts: (provinceId: number) =>
    [...placeKeys.all, "districts", provinceId] as const,
};

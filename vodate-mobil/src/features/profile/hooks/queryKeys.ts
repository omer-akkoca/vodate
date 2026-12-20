export const profileKeys = {
  all: ["profile"] as const,
  detail: (userId: string) => [...profileKeys.all, "detail", userId] as const,
  private: (userId: string) => [...profileKeys.all, "private", userId] as const,
  avatarIcon: (avatarUrl: string, sizePx: number) =>
    [...profileKeys.all, "avatarIcon", avatarUrl, sizePx] as const,
  update: () => [...profileKeys.all, "update"] as const,
  locate: () => [...profileKeys.all, "locate"] as const,
  saveProvince: () => [...profileKeys.all, "saveProvince"] as const,
  saveMatchingEnabled: () =>
    [...profileKeys.all, "saveMatchingEnabled"] as const,
  saveNotificationPreference: (field: string) =>
    [...profileKeys.all, "saveNotificationPreference", field] as const,
  deleteAccount: () => [...profileKeys.all, "deleteAccount"] as const,
};

/** Province reference data; outside `profileKeys.all` so profile invalidation never refetches it. */
export const placeKeys = {
  all: ["places"] as const,
  provinces: () => [...placeKeys.all, "provinces"] as const,
};

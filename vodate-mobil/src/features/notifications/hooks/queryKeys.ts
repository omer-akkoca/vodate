export const notificationsKeys = {
  all: ["notifications"] as const,
  list: () => [...notificationsKeys.all, "list"] as const,
  unreadCount: () => [...notificationsKeys.all, "unreadCount"] as const,
  permission: () => [...notificationsKeys.all, "permission"] as const,
  markRead: () => [...notificationsKeys.all, "markRead"] as const,
};

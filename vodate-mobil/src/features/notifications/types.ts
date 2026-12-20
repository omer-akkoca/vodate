/** Types kept in the notification list. */
export type NotificationType =
  "message_request" | "request_accepted" | "new_event";

/** Every push the server sends; `new_message` is push-only. */
export type PushType = NotificationType | "new_message";

export interface NotificationActor {
  id: string;
  username: string | null;
  avatarUrl: string | null;
}

export interface NotificationEvent {
  id: string;
  title: string | null;
}

/** A row of the in-app notification list. */
export interface AppNotification {
  id: string;
  type: NotificationType;
  createdAt: string;
  isRead: boolean;
  /** Who sent or accepted the request; `null` for debates. */
  actor: NotificationActor | null;
  /** The published debate; `null` for message notifications. */
  event: NotificationEvent | null;
}

export interface NotificationsCursor {
  before: string;
  beforeId: string;
}

/** What the server puts in a push's `data`. */
export interface PushData {
  type: PushType;
  userId?: string;
  eventId?: string;
}

/** OS permission for notifications. */
export type PushPermission = "granted" | "denied" | "undetermined";

export interface PushPromptState {
  /** The explanation before the OS prompt was shown once on this device. */
  hasPrompted: boolean;
}

/** One page of `get_notifications`. */
export interface NotificationsPage {
  items: AppNotification[];
  /** Rows the server returned, unknown types included (decides "more?"). */
  rawCount: number;
  /** Cursor of the last returned row. */
  last: NotificationsCursor | null;
}

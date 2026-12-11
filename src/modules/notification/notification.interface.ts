import { NotificationType } from "./notification.constant";

export interface ICreateNotification {
  user_id: string;

  type: NotificationType;

  title: string;

  message: string;

  data?: Record<string, unknown> | null;

  action_url?: string | null;

  dedupe_key?: string | null;
}

export interface INotificationPayload {
  userId: string;

  type: NotificationType;

  title: string;

  message: string;

  data?: Record<string, unknown>;

  actionUrl?: string;
}

export interface INotificationResponse {
  id: string;

  user_id: string;

  type: string;

  title: string;

  message: string;

  data: unknown;

  action_url: string | null;

  is_read: boolean;

  read_at: Date | null;

  created_at: Date;

  updated_at: Date;
}

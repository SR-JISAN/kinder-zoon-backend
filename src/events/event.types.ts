import { NotificationEventType } from "../modules/notification/notification.constant";

export interface NotificationEventMap {
  [NotificationEventType.ORDER_UPDATED]: {
    userId: string;
    orderId: string;
    status: string;
    message?: string;
  };

  [NotificationEventType.PAYMENT_UPDATED]: {
    userId: string;
    paymentId: string;
    status: string;
    amount?: number;
    currency?: string;
  };

  [NotificationEventType.SECURITY_ALERT]: {
    userId: string;
    title: string;
    message: string;
    actionUrl?: string;
  };

  [NotificationEventType.PROMOTION_CREATED]: {
    userIds: string[];
    title: string;
    message: string;
    actionUrl?: string;
    data?: Record<string, unknown>;
  };
}

export type AppEventType = keyof NotificationEventMap;

export interface AppEvent<T extends AppEventType = AppEventType> {
  eventId: string;
  type: T;
  payload: NotificationEventMap[T];
  occurredAt: Date;
}

export type AnyAppEvent = {
  [K in AppEventType]: AppEvent<K>;
}[AppEventType];

export type AppEventHandler<T extends AppEventType> = (
  event: AppEvent<T>,
) => Promise<void> | void;

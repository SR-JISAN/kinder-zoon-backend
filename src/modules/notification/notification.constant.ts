export const NotificationType = {
  ORDER_UPDATE: "ORDER_UPDATE",
  PAYMENT_UPDATE: "PAYMENT_UPDATE",
  SECURITY_ALERT: "SECURITY_ALERT",
  PROMOTIONAL_UPDATE: "PROMOTIONAL_UPDATE",
  SYSTEM: "SYSTEM",
} as const;

export type NotificationType =
  (typeof NotificationType)[keyof typeof NotificationType];

export const NotificationEventType = {
  ORDER_UPDATED: "ORDER_UPDATED",
  PAYMENT_UPDATED: "PAYMENT_UPDATED",
  SECURITY_ALERT: "SECURITY_ALERT",
  PROMOTION_CREATED: "PROMOTION_CREATED",
} as const;

export type NotificationEventType =
  (typeof NotificationEventType)[keyof typeof NotificationEventType];

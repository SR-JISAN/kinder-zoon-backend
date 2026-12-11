import { randomUUID } from "crypto";

import { dispatchEvent } from "./event.dispatcher";

import { AnyAppEvent, AppEvent, AppEventType, NotificationEventMap } from "./event.types";

export const publishEvent = async <T extends AppEventType>(
  eventType: T,
  payload: NotificationEventMap[T],
): Promise<void> => {
  const event: AppEvent<T> = {
    eventId: randomUUID(),
    type: eventType,
    payload,
    occurredAt: new Date(),
  };

  await dispatchEvent(event as AnyAppEvent);
};

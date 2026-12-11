import {
  AppEvent,
  AppEventHandler,
  AppEventType,
  AnyAppEvent,
} from "./event.types";

type AnyEventHandler = (event: AnyAppEvent) => Promise<void> | void;

const eventHandlers = new Map<AppEventType, Set<AnyEventHandler>>();

export const registerEventHandler = <T extends AppEventType>(
  eventType: T,
  handler: AppEventHandler<T>,
): (() => void) => {
  let handlers = eventHandlers.get(eventType);

  if (!handlers) {
    handlers = new Set<AnyEventHandler>();
    eventHandlers.set(eventType, handlers);
  }

  handlers.add(handler as unknown as AnyEventHandler);

  // Unsubscribe function
  return () => {
    handlers?.delete(handler as unknown as AnyEventHandler);

    if (handlers?.size === 0) {
      eventHandlers.delete(eventType);
    }
  };
};

export const dispatchEvent = async (event: AnyAppEvent): Promise<void> => {
  const handlers = eventHandlers.get(event.type);

  if (!handlers || handlers.size === 0) {
    return;
  }

  const executionResults = await Promise.allSettled(
    Array.from(handlers).map((handler) => handler(event)),
  );

  const errors = executionResults
    .filter(
      (result): result is PromiseRejectedResult => result.status === "rejected",
    )
    .map((result) => result.reason);

  if (errors.length > 0) {
    throw new Error(
      `Event ${event.type} failed in ${errors.length} handler(s): ${errors
        .map((error) =>
          error instanceof Error ? error.message : String(error),
        )
        .join("; ")}`,
    );
  }
};

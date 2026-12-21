import { useEffect, useEffectEvent } from "react";

type EventMapOf<Target> = Target extends Window
  ? WindowEventMap
  : Target extends Document
    ? DocumentEventMap
    : Target extends MediaQueryList
      ? MediaQueryListEventMap
      : Record<string, Event>;

/** Listens to `type` events on `target` while mounted; the handler always sees the latest render without resubscribing. */
export function useEventListener<
  Target extends EventTarget,
  Type extends keyof EventMapOf<Target> & string,
>(
  target: Target | null | undefined,
  type: Type,
  handler: (event: EventMapOf<Target>[Type]) => void,
): void {
  const onEvent = useEffectEvent(handler);

  useEffect(() => {
    if (!target) {
      return;
    }

    const listener = (event: Event) =>
      onEvent(event as EventMapOf<Target>[Type]);
    target.addEventListener(type, listener);
    return () => target.removeEventListener(type, listener);
  }, [target, type]);
}

import { type RefObject, useEffect, useEffectEvent } from "react";

type EventMapOf<Target> = Target extends Window
  ? WindowEventMap
  : Target extends Document
    ? DocumentEventMap
    : Target extends MediaQueryList
      ? MediaQueryListEventMap
      : Target extends HTMLElement
        ? HTMLElementEventMap
        : Record<string, Event>;

/** Listens to `type` events on `target`, or on the element a ref holds at mount, while mounted; the handler always sees the latest render without resubscribing. */
export function useEventListener<
  Target extends EventTarget,
  Type extends keyof EventMapOf<Target> & string,
>(
  target: Target | RefObject<Target | null> | null | undefined,
  type: Type,
  handler: (event: EventMapOf<Target>[Type]) => void,
): void {
  const onEvent = useEffectEvent(handler);

  useEffect(() => {
    const eventTarget = target && "current" in target ? target.current : target;
    if (!eventTarget) {
      return;
    }

    const listener = (event: Event) =>
      onEvent(event as EventMapOf<Target>[Type]);
    eventTarget.addEventListener(type, listener);
    return () => eventTarget.removeEventListener(type, listener);
  }, [target, type]);
}

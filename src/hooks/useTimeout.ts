import { useEffect, useEffectEvent } from "react";

/** Calls `callback` once, `delayMs` after mount, unless unmounted first; the callback always sees the latest render. */
export function useTimeout(callback: () => void, delayMs: number): void {
  const onTimeout = useEffectEvent(callback);

  useEffect(() => {
    const timer = window.setTimeout(() => onTimeout(), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);
}

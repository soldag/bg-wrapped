import { useState } from "react";

import { useEventListener } from "@/hooks/useEventListener";

/** Whether the media query matches; updates when the result changes. */
export function useMediaQuery(query: string): boolean {
  // matchMedia returns a new list on every call, so keep one for the listener.
  const [media] = useState(() =>
    typeof window === "undefined" ? undefined : window.matchMedia?.(query),
  );

  const [matches, setMatches] = useState(media?.matches === true);

  useEventListener(media, "change", (event) => setMatches(event.matches));

  return matches;
}

/** Whether the user asks for reduced motion; updates when the setting changes. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

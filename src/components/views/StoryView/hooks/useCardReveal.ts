import { type RefObject, useLayoutEffect } from "react";

import type { Point } from "@/components/views/StoryView/hooks/useStoryGestures";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const REVEAL_DURATION_MS = 560;
const REVEAL_EASING = "cubic-bezier(.7,0,.2,1)";
const FADE_DURATION_MS = 200;

/** A pending reveal; each new object starts one. */
interface Reveal {
  /** Where the circle grows from; the surface's center without one. */
  origin?: Point;
}

/**
 * Reveals the top card layer in a circle growing from the reveal's origin,
 * or fades it in with reduced motion. `onEnd` must be stable.
 */
export function useCardReveal(
  layerRef: RefObject<HTMLElement | null>,
  surfaceRef: RefObject<HTMLElement | null>,
  reveal: Reveal | null,
  onEnd: () => void,
) {
  const prefersReducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!reveal || !layer) {
      return;
    }

    if (typeof layer.animate !== "function") {
      onEnd();
      return;
    }

    const rect = surfaceRef.current?.getBoundingClientRect();
    const x = reveal.origin?.x ?? (rect ? rect.width / 2 : 0);
    const y = reveal.origin?.y ?? (rect ? rect.height / 2 : 0);
    const animation = prefersReducedMotion
      ? layer.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: FADE_DURATION_MS,
        })
      : layer.animate(
          [
            { clipPath: `circle(0px at ${x}px ${y}px)` },
            { clipPath: `circle(150% at ${x}px ${y}px)` },
          ],
          { duration: REVEAL_DURATION_MS, easing: REVEAL_EASING },
        );
    animation.onfinish = onEnd;
    return () => animation.cancel();
  }, [layerRef, surfaceRef, reveal, onEnd, prefersReducedMotion]);
}

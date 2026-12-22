import { type RefObject, useLayoutEffect } from "react";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { Point } from "@/types/geometry";
import {
  KEYFRAME_COUNT,
  REVEAL_DURATION_MS,
  type Scene,
  TRAIL_DELAY,
  clampProgress,
  easeInOut,
  getBlob,
  getKeyframes,
  getWave,
} from "@/utils/revealShapes";

const FADE_DURATION_MS = 200;

/** How far the tint already reaches at the start, as a share of the width, so a tap shows at once. */
const TINT_HEAD_START = 0.06;
/** When the tint starts to fade and for how long, as shares of the duration. */
const TINT_FADE_START = 0.15;
const TINT_FADE_SHARE = 0.55;

/** A pending reveal; each new object starts one. */
export interface Reveal {
  /** Where the next card grows from; the surface's center without one. */
  origin?: Point;
  isBack: boolean;
  isChapterChange: boolean;
}

/** The tint's opacity, so its edge dissolves on the way instead of sweeping across the whole surface. */
function getTintOpacity(time: number): number {
  return (
    1 - easeInOut(clampProgress((time - TINT_FADE_START) / TINT_FADE_SHARE))
  );
}

/**
 * Reveals the top card layer in a growing blob, or a wave when the chapter
 * changes; with reduced motion it fades in. The tint layer below runs ahead of
 * the card, as neighboring cards often share their background color.
 * `onEnd` must be stable.
 */
export function useCardReveal(
  layerRef: RefObject<HTMLElement | null>,
  tintRef: RefObject<HTMLElement | null>,
  surfaceRef: RefObject<HTMLElement | null>,
  reveal: Reveal | null,
  onEnd: () => void,
) {
  const prefersReducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const layer = layerRef.current;
    const surface = surfaceRef.current;
    if (!reveal || !layer || !surface) {
      return;
    }

    if (typeof layer.animate !== "function") {
      onEnd();
      return;
    }

    if (prefersReducedMotion) {
      const fade = layer.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: FADE_DURATION_MS,
      });
      fade.onfinish = onEnd;
      return () => fade.cancel();
    }

    const { width, height } = surface.getBoundingClientRect();
    const scene: Scene = {
      origin: reveal.origin ?? { x: width / 2, y: height / 2 },
      width,
      height,
      isBack: reveal.isBack,
      phase: Math.random() * 2 * Math.PI,
    };
    const getShape = reveal.isChapterChange ? getWave : getBlob;

    const tintKeyframes = getKeyframes(getShape, scene, {
      headStart: width * TINT_HEAD_START,
    }).map((keyframe, index) => ({
      ...keyframe,
      // Between two chapter colors, a see-through tint would look muddy.
      opacity: reveal.isChapterChange
        ? 1
        : getTintOpacity(index / KEYFRAME_COUNT),
    }));
    const tintAnimation = tintRef.current?.animate(
      tintKeyframes,
      // Keeps its last frame until the card's animation ends.
      { duration: REVEAL_DURATION_MS, fill: "forwards" },
    );
    const cardAnimation = layer.animate(
      getKeyframes(getShape, scene, { delay: TRAIL_DELAY }),
      REVEAL_DURATION_MS,
    );
    cardAnimation.onfinish = onEnd;
    return () => {
      tintAnimation?.cancel();
      cardAnimation.cancel();
    };
  }, [layerRef, tintRef, surfaceRef, reveal, onEnd, prefersReducedMotion]);
}

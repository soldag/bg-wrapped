import { type RefObject, useLayoutEffect } from "react";

import type { Point } from "@/components/views/StoryView/hooks/useStoryGestures";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

const REVEAL_DURATION_MS = 820;
const FADE_DURATION_MS = 200;

/** Shapes are precomputed per keyframe, as CSS can't animate their wobble. */
const KEYFRAME_COUNT = 32;
/** How far the card trails its tint, as a share of the duration. */
const CARD_DELAY = 0.08;
/** The share of the duration a shape needs to cover the surface. */
const GROWTH_SHARE = 1 - CARD_DELAY;
/** How far the tint already reaches at the start, as a share of the width, so a tap shows at once. */
const TINT_HEAD_START = 0.06;
/** When the tint starts to fade and for how long, as shares of the duration. */
const TINT_FADE_START = 0.15;
const TINT_FADE_SHARE = 0.55;

const BLOB_POINTS = 16;
const WAVE_SEGMENTS = 14;

/** A pending reveal; each new object starts one. */
export interface Reveal {
  /** Where the next card grows from; the surface's center without one. */
  origin?: Point;
  isBack: boolean;
  isChapterChange: boolean;
}

interface Scene {
  origin: Point;
  width: number;
  height: number;
  isBack: boolean;
  /** Random, so no two reveals wobble the same. */
  phase: number;
}

/**
 * Returns the SVG path at `time`; `growth` is how far the shape has grown. Both go from 0 to 1.
 * `headStart` is how many pixels the shape is ahead from the beginning.
 */
type GetShape = (
  scene: Scene,
  time: number,
  growth: number,
  headStart: number,
) => string;

function clampProgress(progress: number): number {
  return Math.min(1, Math.max(0, progress));
}

function easeOut(progress: number, power: number): number {
  return 1 - (1 - progress) ** power;
}

function easeInOut(progress: number): number {
  return progress * progress * (3 - 2 * progress);
}

function toCoordinates({ x, y }: Point): string {
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}

/** A smooth curve through the points; the first and last only set its direction at the ends. */
function toCurve(points: Point[]): string {
  const segments = points.slice(1, -2).map((start, index) => {
    const before = points[index];
    const end = points[index + 2];
    const after = points[index + 3];
    const startControl = {
      x: start.x + (end.x - before.x) / 6,
      y: start.y + (end.y - before.y) / 6,
    };
    const endControl = {
      x: end.x - (after.x - start.x) / 6,
      y: end.y - (after.y - start.y) / 6,
    };
    return `C${[startControl, endControl, end].map(toCoordinates).join(" ")}`;
  });

  return `M${toCoordinates(points[1])}${segments.join("")}`;
}

/** A wobbling drop that grows from the origin. */
const getBlob: GetShape = (
  { origin, width, height, phase },
  time,
  growth,
  headStart,
) => {
  const farthestCorner = Math.hypot(
    Math.max(origin.x, width - origin.x),
    Math.max(origin.y, height - origin.y),
  );
  // Overshoots the corner, so the wobble's dents clear it too.
  const reach = farthestCorner * 1.2;
  // Moves off right away, but without the rush of a plain ease-out.
  const radius =
    headStart +
    reach * (0.45 * easeOut(growth, 1.8) + 0.55 * easeInOut(growth));
  const wobble = 0.09 * (1 - 0.4 * growth);

  // Three points more than needed close the curve smoothly.
  const outline = Array(BLOB_POINTS + 3)
    .keys()
    .map((index) => {
      const angle = (index / BLOB_POINTS) * 2 * Math.PI;
      const dent =
        0.6 * Math.sin(3 * angle + phase + 3.2 * time) +
        0.4 * Math.sin(2 * angle - 1.7 * phase - 4 * time);
      const distance = radius * (1 + wobble * dent);
      return {
        x: origin.x + Math.cos(angle) * distance,
        y: origin.y + Math.sin(angle) * distance,
      };
    })
    .toArray();

  return `${toCurve(outline)}Z`;
};

/** A wave from the right edge, or the left one when going back, that bulges at the origin's height. */
const getWave: GetShape = (
  { origin, width, height, isBack, phase },
  time,
  growth,
  headStart,
) => {
  const toX = (depth: number) => (isBack ? depth : width - depth);

  const front = headStart + width * (1.3 * easeOut(growth, 1.7) - 0.12);
  // Rises and falls again, so the wave ends flat.
  const swell = Math.sin(Math.PI * Math.min(1, 1.05 * growth + 0.06));
  const bulgeHeight = height * (0.13 + 0.25 * growth);

  const edge = Array(WAVE_SEGMENTS + 3)
    .keys()
    .map((index) => {
      // From a bit above the surface to a bit below it.
      const y = height * (1.2 * ((index - 1) / WAVE_SEGMENTS) - 0.1);
      const bulge = 0.42 * Math.exp(-(((y - origin.y) / bulgeHeight) ** 2));
      const ripple = 0.045 * Math.sin((9 * y) / height + phase + 5 * time);
      return { x: toX(front + width * swell * (bulge + ripple)), y };
    })
    .toArray();

  const outerX = toX(-0.6 * width);
  const bottom = { x: outerX, y: 1.1 * height };
  const top = { x: outerX, y: -0.1 * height };
  return `${toCurve(edge)}L${toCoordinates(bottom)}L${toCoordinates(top)}Z`;
};

function getKeyframes(
  getShape: GetShape,
  scene: Scene,
  { delay = 0, headStart = 0 },
): Keyframe[] {
  return Array(KEYFRAME_COUNT + 1)
    .keys()
    .map((index) => {
      const time = index / KEYFRAME_COUNT;
      const growth = clampProgress((time - delay) / GROWTH_SHARE);
      return {
        clipPath: `path("${getShape(scene, time, growth, headStart)}")`,
      };
    })
    .toArray();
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
      getKeyframes(getShape, scene, { delay: CARD_DELAY }),
      REVEAL_DURATION_MS,
    );
    cardAnimation.onfinish = onEnd;
    return () => {
      tintAnimation?.cancel();
      cardAnimation.cancel();
    };
  }, [layerRef, tintRef, surfaceRef, reveal, onEnd, prefersReducedMotion]);
}

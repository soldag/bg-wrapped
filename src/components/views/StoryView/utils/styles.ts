import type { CSSProperties } from "react";

const STAGGER_BASE_MS = 180;
const STAGGER_MS = 70;

/** The entrance animation delay of the element at `animationOrder`. */
export function getStaggerStyle(animationOrder: number): CSSProperties {
  return {
    animationDelay: `${STAGGER_BASE_MS + animationOrder * STAGGER_MS}ms`,
  };
}

const TILE_BASE_MS = 260;
const TILE_MS = 9;
const TILE_MAX_STAGGERED = 70;

/** The entrance animation delay of the `index`-th cover tile, capped for long grids. */
export function getTileDelayStyle(index: number): CSSProperties {
  return {
    animationDelay: `${TILE_BASE_MS + Math.min(index, TILE_MAX_STAGGERED) * TILE_MS}ms`,
  };
}

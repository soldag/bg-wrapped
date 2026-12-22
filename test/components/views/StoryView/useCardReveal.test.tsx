import { renderHook } from "@testing-library/react";

import {
  type Reveal,
  useCardReveal,
} from "@/components/views/StoryView/hooks/useCardReveal";

const WIDTH = 300;
const HEIGHT = 600;
const ORIGIN = { x: 200, y: 400 };

function createLayer() {
  const animation = { cancel: vi.fn(), onfinish: null as (() => void) | null };
  const element = document.createElement("div");
  element.animate = vi.fn(() => animation) as unknown as Element["animate"];

  const getKeyframes = () =>
    vi.mocked(element.animate).mock.calls[0][0] as Keyframe[];

  /** The clip path of every keyframe. */
  const getShapes = () =>
    getKeyframes().map(({ clipPath }) => String(clipPath));

  return { element, animation, getKeyframes, getShapes };
}

/** The end point of each path command. */
function getOutline(shape: string) {
  return [...shape.matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[CLZ])/g)].map(
    ([, x, y]) => ({ x: Number(x), y: Number(y) }),
  );
}

function renderReveal(reveal: Partial<Reveal>) {
  const layer = createLayer();
  const tint = createLayer();
  const surface = document.createElement("div");
  surface.getBoundingClientRect = () => new DOMRect(0, 0, WIDTH, HEIGHT);

  const refs = [layer, tint].map(({ element }) => ({ current: element }));
  const surfaceRef = { current: surface };
  const pendingReveal: Reveal = {
    origin: ORIGIN,
    isBack: false,
    isChapterChange: false,
    ...reveal,
  };
  const onEnd = vi.fn();
  const { unmount } = renderHook(() =>
    useCardReveal(refs[0], refs[1], surfaceRef, pendingReveal, onEnd),
  );

  return { layer, tint, onEnd, unmount };
}

describe("useCardReveal", () => {
  it("grows a blob from the origin until it covers the surface", () => {
    const { layer, tint } = renderReveal({});
    const farthestCorner = Math.hypot(ORIGIN.x, ORIGIN.y);

    for (const { getShapes } of [layer, tint]) {
      const distances = getOutline(getShapes().at(-1)!).map(({ x, y }) =>
        Math.hypot(x - ORIGIN.x, y - ORIGIN.y),
      );
      expect(Math.min(...distances)).toBeGreaterThan(farthestCorner);
    }

    for (const { x, y } of getOutline(layer.getShapes()[0])) {
      expect({ x, y }).toEqual(ORIGIN);
    }
  });

  it("shows the tint at once and fades it out", () => {
    const { tint } = renderReveal({});
    for (const { x, y } of getOutline(tint.getShapes()[0])) {
      expect(Math.hypot(x - ORIGIN.x, y - ORIGIN.y)).toBeGreaterThan(10);
    }

    const opacities = tint.getKeyframes().map(({ opacity }) => opacity);
    expect(opacities[0]).toBe(1);
    expect(opacities.at(-1)).toBe(0);
  });

  it("keeps the tint opaque on a chapter change", () => {
    const { tint } = renderReveal({ isChapterChange: true });
    expect(tint.getKeyframes().every(({ opacity }) => opacity === 1)).toBe(
      true,
    );
  });

  it.each([
    { isBack: false, startEdge: WIDTH, endEdge: 0 },
    { isBack: true, startEdge: 0, endEdge: WIDTH },
  ])(
    "sweeps a wave across on a chapter change (isBack: $isBack)",
    ({ isBack, startEdge, endEdge }) => {
      const { layer } = renderReveal({ isBack, isChapterChange: true });
      const isPast = (x: number, edge: number) =>
        isBack ? x >= edge : x <= edge;

      const shapes = layer.getShapes();
      // The last two points are the wave's far corners, off the surface.
      const start = getOutline(shapes[0]).slice(0, -2);
      const end = getOutline(shapes.at(-1)!).slice(0, -2);
      expect(start.some(({ x }) => !isPast(x, startEdge))).toBe(true);
      expect(end.every(({ x }) => isPast(x, endEdge))).toBe(true);
      expect(Math.min(...end.map(({ y }) => y))).toBeLessThan(0);
      expect(Math.max(...end.map(({ y }) => y))).toBeGreaterThan(HEIGHT);
    },
  );

  it.each([false, true])(
    "keeps the path commands equal, so the shapes interpolate (isChapterChange: %s)",
    (isChapterChange) => {
      const { layer } = renderReveal({ isChapterChange });
      const commands = layer
        .getShapes()
        .map((shape) => shape.replaceAll(/[-\d. ]/g, ""));
      expect(new Set(commands).size).toBe(1);
      expect(commands[0]).not.toContain("NaN");
    },
  );

  it("ends with the card's animation and cancels both on cleanup", () => {
    const { layer, tint, onEnd, unmount } = renderReveal({});
    layer.animation.onfinish?.();
    expect(onEnd).toHaveBeenCalledOnce();
    unmount();
    expect(layer.animation.cancel).toHaveBeenCalled();
    expect(tint.animation.cancel).toHaveBeenCalled();
  });
});

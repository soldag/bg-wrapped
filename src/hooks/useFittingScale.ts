import { type RefObject, useLayoutEffect, useState } from "react";

/** The largest scale at which a `width` × `height` box fits into the element. */
export function useFittingScale(
  ref: RefObject<HTMLElement | null>,
  width: number,
  height: number,
): number {
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const update = () => {
      if (element.clientWidth > 0 && element.clientHeight > 0) {
        setScale(
          Math.min(element.clientWidth / width, element.clientHeight / height),
        );
      }
    };

    update();
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(update);
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [ref, width, height]);
  return scale;
}

import { type RefObject, useLayoutEffect, useRef, useState } from "react";

/**
 * How many items, from `max` down to 1, the element can show without its last
 * child reaching into its bottom padding. The element must be positioned or
 * share its children's offset parent.
 */
export function useFittingCount(
  ref: RefObject<HTMLElement | null>,
  max: number,
): number {
  const measuredHeightRef = useRef(0);
  // An object, so that a resize triggers a new measurement at the same count.
  const [fit, setFit] = useState({ count: max });

  // Shows one item less per pass until the content fits, all before painting.
  useLayoutEffect(() => {
    const element = ref.current;
    const lastChild = element?.lastElementChild;
    if (!element || !(lastChild instanceof HTMLElement)) {
      return;
    }

    measuredHeightRef.current = element.clientHeight;
    const top = lastChild.offsetParent === element ? 0 : element.offsetTop;
    const available =
      top +
      element.clientHeight -
      parseFloat(getComputedStyle(element).paddingBottom || "0");
    // Offsets, unlike `scrollHeight`, ignore the transforms of entrance animations.
    if (
      fit.count > 1 &&
      lastChild.offsetTop + lastChild.offsetHeight > available
    ) {
      setFit({ count: fit.count - 1 });
    }
  }, [ref, fit]);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    let isActive = true;
    // Fallback fonts may have needed more lines.
    void document.fonts?.ready.then(() => isActive && setFit({ count: max }));
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(() => {
            if (element.clientHeight !== measuredHeightRef.current) {
              setFit({ count: max });
            }
          });
    observer?.observe(element);
    return () => {
      isActive = false;
      observer?.disconnect();
    };
  }, [ref, max]);

  return fit.count;
}

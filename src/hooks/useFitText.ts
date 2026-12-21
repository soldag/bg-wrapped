import { type RefObject, useLayoutEffect, useState } from "react";

interface FitTextOptions {
  /** Smallest font size in px; used when even it doesn't fit. */
  min: number;
  /** Largest font size in px. */
  max: number;
  maxLines: number;
}

/**
 * The largest whole-px font size between `min` and `max` at which the
 * element's text fits its width in at most `maxLines` lines, without breaking
 * a word. Hyphenation and `overflow-wrap` only apply when even `min` overflows.
 */
export function useFitText(
  ref: RefObject<HTMLElement | null>,
  text: string,
  { min, max, maxLines }: FitTextOptions,
): number {
  const [fontSize, setFontSize] = useState(max);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    const fits = (size: number) => {
      element.style.fontSize = `${size}px`;
      const style = getComputedStyle(element);
      // Unitless or "normal" (≈ 1.2) when the browser doesn't resolve it to px.
      const lineHeight = style.lineHeight.endsWith("px")
        ? parseFloat(style.lineHeight)
        : (parseFloat(style.lineHeight) || 1.2) * size;
      const contentHeight =
        element.scrollHeight -
        parseFloat(style.paddingTop || "0") -
        parseFloat(style.paddingBottom || "0");
      return (
        element.scrollWidth <= element.clientWidth &&
        Math.round(contentHeight / lineHeight) <= maxLines
      );
    };

    const update = () => {
      if (element.clientWidth === 0) {
        return;
      }

      // Measure unbroken words, so a long word shrinks the text instead.
      element.style.hyphens = "manual";
      element.style.overflowWrap = "normal";
      let low = min;
      let high = max;
      while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        if (fits(middle)) {
          low = middle;
        } else {
          high = middle - 1;
        }
      }

      element.style.hyphens = "";
      element.style.overflowWrap = "";
      element.style.fontSize = `${low}px`;
      setFontSize(low);
    };

    update();
    let isActive = true;
    void document.fonts?.ready.then(() => isActive && update());
    const observer =
      typeof ResizeObserver === "undefined"
        ? undefined
        : new ResizeObserver(update);
    observer?.observe(element);
    return () => {
      isActive = false;
      observer?.disconnect();
    };
  }, [ref, text, min, max, maxLines]);
  return fontSize;
}

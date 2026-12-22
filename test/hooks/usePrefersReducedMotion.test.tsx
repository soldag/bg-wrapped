import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

import { changeMatches, mockMediaQueryList } from "@test/helpers/mediaQuery";

const originalMatchMedia = window.matchMedia;

describe("usePrefersReducedMotion", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("follows the reduced-motion setting", () => {
    const mediaQueryList = mockMediaQueryList(false);

    const { result } = renderHook(() => usePrefersReducedMotion());

    expect(window.matchMedia).toHaveBeenCalledWith(
      "(prefers-reduced-motion: reduce)",
    );
    expect(result.current).toBe(false);

    changeMatches(mediaQueryList, true);

    expect(result.current).toBe(true);

    changeMatches(mediaQueryList, false);

    expect(result.current).toBe(false);
  });
});

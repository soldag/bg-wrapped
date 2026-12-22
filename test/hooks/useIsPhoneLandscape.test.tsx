import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useIsPhoneLandscape } from "@/hooks/useIsPhoneLandscape";

import { changeMatches, mockMediaQueryList } from "@test/helpers/mediaQuery";

const originalMatchMedia = window.matchMedia;

describe("useIsPhoneLandscape", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("matches low touch screens in landscape and follows rotation", () => {
    const mediaQueryList = mockMediaQueryList(false);

    const { result } = renderHook(() => useIsPhoneLandscape());

    expect(window.matchMedia).toHaveBeenCalledWith(
      "(orientation: landscape) and (pointer: coarse) and (max-height: 500px)",
    );
    expect(result.current).toBe(false);

    changeMatches(mediaQueryList, true);

    expect(result.current).toBe(true);

    changeMatches(mediaQueryList, false);

    expect(result.current).toBe(false);
  });
});

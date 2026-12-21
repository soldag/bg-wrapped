import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "@/hooks/useMediaQuery";

const originalMatchMedia = window.matchMedia;

function mockMediaQueryList(matches: boolean) {
  const mediaQueryList = Object.assign(new EventTarget(), { matches });
  window.matchMedia = vi.fn(
    () => mediaQueryList,
  ) as unknown as typeof window.matchMedia;
  return mediaQueryList;
}

function changeMatches(mediaQueryList: EventTarget, matches: boolean) {
  act(() => {
    mediaQueryList.dispatchEvent(
      Object.assign(new Event("change"), { matches }),
    );
  });
}

describe("useMediaQuery", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("returns the initial match and follows changes", () => {
    const mediaQueryList = mockMediaQueryList(true);

    const { result } = renderHook(() => useMediaQuery("(pointer: fine)"));

    expect(window.matchMedia).toHaveBeenCalledWith("(pointer: fine)");
    expect(result.current).toBe(true);

    changeMatches(mediaQueryList, false);

    expect(result.current).toBe(false);
  });

  it("stops following changes after unmount", () => {
    const mediaQueryList = mockMediaQueryList(false);
    const removeSpy = vi.spyOn(mediaQueryList, "removeEventListener");

    const { unmount } = renderHook(() => useMediaQuery("(pointer: fine)"));
    unmount();

    expect(removeSpy).toHaveBeenCalledWith("change", expect.any(Function));
  });

  it("returns false without matchMedia support", () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;

    const { result } = renderHook(() => useMediaQuery("(pointer: fine)"));

    expect(result.current).toBe(false);
  });
});

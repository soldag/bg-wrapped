import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useTimeout } from "@/hooks/useTimeout";

describe("useTimeout", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calls the latest callback once after the delay", () => {
    const first = vi.fn();
    const second = vi.fn();

    const { rerender } = renderHook(
      ({ callback }) => useTimeout(callback, 800),
      { initialProps: { callback: first } },
    );
    vi.advanceTimersByTime(799);
    rerender({ callback: second });

    expect(second).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(800);

    expect(second).toHaveBeenCalledTimes(1);
  });

  it("does not call the callback after unmount", () => {
    const callback = vi.fn();

    const { unmount } = renderHook(() => useTimeout(callback, 800));
    unmount();
    vi.advanceTimersByTime(800);

    expect(callback).not.toHaveBeenCalled();
  });
});

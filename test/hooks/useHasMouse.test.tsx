import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { useHasMouse } from "@/hooks/useHasMouse";

import { mockMediaQueryList } from "@test/helpers/mediaQuery";

const originalMatchMedia = window.matchMedia;

describe("useHasMouse", () => {
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it.each([true, false])("follows the pointer type (%s)", (matches) => {
    mockMediaQueryList(matches);

    const { result } = renderHook(() => useHasMouse());

    expect(window.matchMedia).toHaveBeenCalledWith(
      "(hover: hover) and (pointer: fine)",
    );
    expect(result.current).toBe(matches);
  });
});

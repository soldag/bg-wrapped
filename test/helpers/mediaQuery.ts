import { act } from "@testing-library/react";
import { vi } from "vitest";

/** Mocks `window.matchMedia` with one list for every query. Restore it afterwards. */
export function mockMediaQueryList(matches: boolean) {
  const mediaQueryList = Object.assign(new EventTarget(), { matches });
  window.matchMedia = vi.fn(
    () => mediaQueryList,
  ) as unknown as typeof window.matchMedia;
  return mediaQueryList;
}

/** Sets the list's result and notifies its listeners. */
export function changeMatches(
  mediaQueryList: EventTarget & { matches: boolean },
  matches: boolean,
) {
  mediaQueryList.matches = matches;
  act(() => {
    mediaQueryList.dispatchEvent(
      Object.assign(new Event("change"), { matches }),
    );
  });
}

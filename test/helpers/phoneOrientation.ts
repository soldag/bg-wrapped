import { changeMatches } from "@test/helpers/mediaQuery";

/** Mocks a phone's media queries; the returned function rotates it. Restore `window.matchMedia` afterwards. */
export function mockPhoneOrientation(isLandscape = false) {
  const landscapeList = Object.assign(new EventTarget(), {
    matches: isLandscape,
  });
  const otherList = Object.assign(new EventTarget(), { matches: false });
  window.matchMedia = ((query: string) =>
    query.includes("landscape")
      ? landscapeList
      : otherList) as unknown as typeof window.matchMedia;

  return (matches: boolean) => changeMatches(landscapeList, matches);
}

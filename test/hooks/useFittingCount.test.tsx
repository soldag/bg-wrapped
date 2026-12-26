import { act, render, screen } from "@testing-library/react";
import { useRef } from "react";

import { useFittingCount } from "@/hooks/useFittingCount";

const ITEM_HEIGHT = 10;
let containerHeight = 0;
let resize = () => {};

function FittingCountProbe() {
  const ref = useRef<HTMLDivElement>(null);
  const count = useFittingCount(ref, 5);

  return (
    <div ref={ref} data-testid="container">
      {[1, 2, 3, 4, 5].slice(0, count).map((item) => (
        <div key={item} />
      ))}
    </div>
  );
}

function getShownCount() {
  return screen.getByTestId("container").childElementCount;
}

describe("useFittingCount", () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, "clientHeight", "get").mockImplementation(
      () => containerHeight,
    );
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(
      ITEM_HEIGHT,
    );
    vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(
      function (this: HTMLElement) {
        const siblings = [...(this.parentElement?.children ?? [])];
        return siblings.indexOf(this) * ITEM_HEIGHT;
      },
    );
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resize = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    [100, 5],
    [35, 3],
    [5, 1],
  ])("shows what fits into %i px", (height, count) => {
    containerHeight = height;
    render(<FittingCountProbe />);
    expect(getShownCount()).toBe(count);
  });

  it("measures again when the height changes", () => {
    containerHeight = 100;
    render(<FittingCountProbe />);
    for (const [height, count] of [
      [25, 2],
      [45, 4],
    ]) {
      containerHeight = height;
      act(() => resize());
      expect(getShownCount()).toBe(count);
    }
  });
});

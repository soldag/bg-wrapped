import { act, fireEvent, screen } from "@testing-library/react";

import type { StoryCard } from "@/components/views/StoryView/cards/catalog";
import Story from "@/components/views/StoryView/components/Story";
import { useStoryPlayback } from "@/components/views/StoryView/contexts/StoryPlayback";
import { Chapter } from "@/types/chapters";

import { mockPhoneOrientation } from "@test/helpers/phoneOrientation";
import { renderWithIntl } from "@test/helpers/renderWithIntl";

function card(
  id: string,
  chapter: Chapter,
  durationMs: number,
  extra: Partial<StoryCard> = {},
): StoryCard {
  return {
    id,
    chapter,
    durationMs,
    content: <p>Card {id}</p>,
    isIntro: false,
    isSummary: false,
    ...extra,
  };
}

const CARDS: StoryCard[] = [
  card("P0", Chapter.Plays, 3000, { isIntro: true }),
  card("P1", Chapter.Plays, 6000),
  card("S0", Chapter.Social, 3000, { isIntro: true }),
  card("C3", Chapter.Competition, 9000),
  card("R2", Chapter.Profile, 0, { isSummary: true, content: null }),
];

function setReducedMotion(reduced: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduced && query.includes("reduce"),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

function renderStory(cards = CARDS, onClose = () => {}) {
  return renderWithIntl(
    <Story
      cards={cards}
      title="Nora's 2026"
      renderSummary={(controls) => (
        <div>
          <button type="button" onClick={controls.replay}>
            Summary
          </button>
        </div>
      )}
      onClose={onClose}
    />,
  );
}

function surface() {
  const element = screen.getByTestId("story-surface");
  element.getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      width: 300,
      height: 600,
      right: 300,
      bottom: 600,
      x: 0,
      y: 0,
    }) as DOMRect;
  return element;
}

function playPauseButton() {
  return screen.getByTestId("play-pause");
}

/** The growing fill of the current card's progress segment, which times the card. */
function currentFill() {
  return screen
    .getByTestId("progress-bar")
    .querySelector<HTMLElement>(".animate-progress-fill")!;
}

/** Plays the current card to its end. */
function finishCard() {
  // jsdom has no AnimationEvent, so React listens for the prefixed event.
  fireEvent(currentFill(), new Event("webkitAnimationEnd", { bubbles: true }));
}

function tap(x: number) {
  const element = surface();
  fireEvent.pointerDown(element, { clientX: x, clientY: 300 });
  fireEvent.pointerUp(element, { clientX: x, clientY: 300 });
}

describe("Story", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setReducedMotion(false);
    // jsdom rejects the ids of synthetic pointers.
    Element.prototype.setPointerCapture = () => {};
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("navigates with taps on the right two thirds and the left third", () => {
    renderStory();
    expect(screen.getByText("Card P0")).toBeInTheDocument();
    tap(150);
    expect(screen.getByText("Card P1")).toBeInTheDocument();
    tap(250);
    expect(screen.getByText("Card S0")).toBeInTheDocument();
    tap(50);
    expect(screen.getByText("Card P1")).toBeInTheDocument();
  });

  it("toggles play/pause with the button in the top right", () => {
    renderStory();
    fireEvent.click(playPauseButton());
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("paused");
    fireEvent.click(playPauseButton());
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("running");
    finishCard();
    expect(screen.getByText("Card P1")).toBeInTheDocument();
  });

  it("flashes a pause or play icon when toggling, but not when holding", () => {
    renderStory();
    expect(screen.queryByTestId("toggle-flash")).not.toBeInTheDocument();
    fireEvent.click(playPauseButton());
    expect(screen.getByTestId("toggle-flash")).toHaveAttribute(
      "data-paused",
      "true",
    );
    fireEvent.keyDown(window, { key: " ", code: "Space" });
    expect(screen.getByTestId("toggle-flash")).toHaveAttribute(
      "data-paused",
      "false",
    );
    // jsdom has no AnimationEvent, so React listens for the prefixed event.
    fireEvent(
      screen.getByTestId("toggle-flash").firstElementChild!,
      new Event("webkitAnimationEnd", { bubbles: true }),
    );
    expect(screen.queryByTestId("toggle-flash")).not.toBeInTheDocument();
    const element = surface();
    fireEvent.pointerDown(element, { clientX: 150, clientY: 300 });
    act(() => vi.advanceTimersByTime(300));
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(screen.queryByTestId("toggle-flash")).not.toBeInTheDocument();
    fireEvent.pointerUp(element, { clientX: 150, clientY: 300 });
  });

  it("resumes playing when navigating while paused", () => {
    renderStory();
    fireEvent.click(playPauseButton());
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    tap(250);
    expect(screen.getByText("Card P1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("running");
    finishCard();
    expect(screen.getByText("Card S0")).toBeInTheDocument();
  });

  it("navigates with swipes and arrow keys", () => {
    renderStory();
    const element = surface();
    fireEvent.pointerDown(element, { clientX: 200, clientY: 300 });
    fireEvent.pointerUp(element, { clientX: 100, clientY: 300 });
    expect(screen.getByText("Card P1")).toBeInTheDocument();
    fireEvent.pointerDown(element, { clientX: 100, clientY: 300 });
    fireEvent.pointerUp(element, { clientX: 200, clientY: 300 });
    expect(screen.getByText("Card P0")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("Card P1")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("Card P0")).toBeInTheDocument();
  });

  it("reveals cards in a blob, and new chapters in a wave from the side navigated to", () => {
    const animate = vi.fn<(keyframes: Keyframe[]) => { cancel: () => void }>(
      () => ({
        cancel: () => {},
      }),
    );
    Element.prototype.animate = animate as unknown as Element["animate"];
    onTestFinished(() => {
      delete (Element.prototype as Partial<Element>).animate;
    });
    renderStory();
    surface();

    const getLastShape = () => String(animate.mock.lastCall![0][0].clipPath);
    // Only the wave has straight lines; they run along its outer side.
    const getOuterX = () => Number(/L(-?[\d.]+)/.exec(getLastShape())?.[1]);

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(getLastShape()).not.toContain("L");
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(getOuterX()).toBeGreaterThan(300);
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(getOuterX()).toBeLessThan(0);
  });

  it("counts every navigation in one batch", () => {
    renderStory();
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    });
    expect(screen.getByText("Card S0")).toBeInTheDocument();
  });

  it("auto-advances after each card's duration and stops on the summary", () => {
    renderStory();
    const expected = [
      ["Card P0", "3000ms"],
      ["Card P1", "6000ms"],
      ["Card S0", "3000ms"],
      ["Card C3", "9000ms"],
    ];
    for (const [text, duration] of expected) {
      expect(screen.getByText(text)).toBeInTheDocument();
      expect(currentFill().style.animationDuration).toBe(duration);
      finishCard();
    }

    expect(screen.getByText(/^Summary/)).toBeInTheDocument();
    // The summary has no progress bar that could advance it.
    expect(screen.queryByTestId("progress-bar")).not.toBeInTheDocument();
  });

  it("fills the current progress segment over the card's duration", () => {
    renderStory();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    const segments = screen.getByTestId("progress-bar").children;
    expect(segments).toHaveLength(1);
    const fill = segments[0].firstElementChild as HTMLElement;
    expect(fill).toHaveClass("animate-progress-fill");
    expect(fill.style.animationDuration).toBe("9000ms");
  });

  it("fills the current chapter continuously with the current card", () => {
    renderStory();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    const chapter = screen.getByTestId("chapter-bar").children[0];
    const [done, growing] = [...chapter.children] as HTMLElement[];
    expect(done.style.width).toBe("50%");
    expect(growing).toHaveClass("animate-progress-fill");
    expect(growing.style.left).toBe("50%");
    expect(growing.style.width).toBe("50%");
    expect(growing.style.animationDuration).toBe("6000ms");
  });

  it("shows one pill per chapter and the current chapter's segments", () => {
    renderStory();
    const pills = () => [...screen.getByTestId("chapter-bar").children];
    // The summary is no chapter of its own.
    expect(pills().map((pill) => pill.hasAttribute("data-current"))).toEqual([
      true,
      false,
      false,
    ]);
    expect(screen.getByTestId("progress-bar").children).toHaveLength(2);
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(pills().map((pill) => pill.hasAttribute("data-current"))).toEqual([
      false,
      true,
      false,
    ]);
    expect(screen.getByTestId("progress-bar").children).toHaveLength(1);
  });

  it("hides the progress bar on the summary", () => {
    renderStory();
    for (let step = 0; step < CARDS.length - 1; step++) {
      fireEvent.keyDown(window, { key: "ArrowRight" });
    }

    expect(screen.getByText(/^Summary/)).toBeInTheDocument();
    expect(screen.queryByTestId("chapter-bar")).not.toBeInTheDocument();
    expect(screen.queryByTestId("progress-bar")).not.toBeInTheDocument();
  });

  it("lets a card pause the story", () => {
    function PauseButton() {
      const { pause } = useStoryPlayback();

      return (
        <button type="button" onClick={pause}>
          Read more
        </button>
      );
    }

    renderStory([
      card("P1", Chapter.Plays, 6000, { content: <PauseButton /> }),
      card("P2", Chapter.Plays, 6000),
      ...CARDS.slice(-1),
    ]);
    fireEvent.click(screen.getByRole("button", { name: "Read more" }));
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("paused");
  });

  it("pauses when the tab is hidden and stays paused when it's back", () => {
    renderStory();
    const setHidden = (hidden: boolean) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: hidden,
      });
      fireEvent(document, new Event("visibilitychange"));
    };

    act(() => setHidden(true));
    act(() => setHidden(false));
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("paused");
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
  });

  it("pauses in phone landscape and plays on when upright again", () => {
    const rotatePhone = mockPhoneOrientation();
    renderStory();
    tap(250);
    const fill = currentFill();
    expect(fill.style.animationPlayState).toBe("running");
    rotatePhone(true);
    expect(fill.style.animationPlayState).toBe("paused");
    rotatePhone(false);
    // The same element, so the fill continues instead of starting over.
    expect(currentFill()).toBe(fill);
    expect(fill.style.animationPlayState).toBe("running");
    expect(screen.getByText("Card P1")).toBeInTheDocument();
    expect(screen.queryByTestId("toggle-flash")).not.toBeInTheDocument();
  });

  it("stays paused after phone landscape when it was paused before", () => {
    const rotatePhone = mockPhoneOrientation();
    renderStory();
    fireEvent.click(playPauseButton());
    rotatePhone(true);
    rotatePhone(false);
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("paused");
    expect(screen.getByText("Card P0")).toBeInTheDocument();
  });

  it("waits on the first card when opened in phone landscape", () => {
    const rotatePhone = mockPhoneOrientation(true);
    renderStory();
    expect(currentFill().style.animationPlayState).toBe("paused");
    rotatePhone(false);
    expect(currentFill().style.animationPlayState).toBe("running");
    expect(screen.getByText("Card P0")).toBeInTheDocument();
  });

  it("pauses while holding and resumes on release", () => {
    renderStory();
    const element = surface();
    fireEvent.pointerDown(element, { clientX: 200, clientY: 300 });
    act(() => vi.advanceTimersByTime(300));
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("paused");
    fireEvent.pointerUp(element, { clientX: 200, clientY: 300 });
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
    // The hold did not navigate; the card's time continues.
    expect(screen.getByText("Card P0")).toBeInTheDocument();
    expect(currentFill().style.animationPlayState).toBe("running");
  });

  it("captures the pointer, so a release outside the card ends the hold", () => {
    renderStory();
    const element = surface();
    const capture = vi.fn();
    element.setPointerCapture = capture;
    fireEvent.pointerDown(element, {
      clientX: 200,
      clientY: 300,
      pointerId: 7,
    });
    expect(capture).toHaveBeenCalledWith(7);
  });

  it("prevents the browser's long press, except on buttons", () => {
    renderStory();

    // fireEvent returns false when the default was prevented.
    expect(fireEvent.touchStart(surface())).toBe(false);
    expect(fireEvent.touchStart(playPauseButton())).toBe(true);
  });

  it("toggles play/pause with the space bar", () => {
    renderStory();
    fireEvent.keyDown(window, { key: " ", code: "Space" });
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    fireEvent.keyUp(window, { key: " ", code: "Space" });
    // Key repeat while holding does not toggle again.
    fireEvent.keyDown(window, { key: " ", code: "Space", repeat: true });
    expect(screen.getByRole("button", { name: "Play" })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: " ", code: "Space" });
    expect(screen.getByRole("button", { name: "Pause" })).toBeInTheDocument();
  });

  it("does not auto-advance with reduced motion", () => {
    setReducedMotion(true);
    renderStory();
    // No growing fill, so nothing times the card.
    expect(
      screen
        .getByTestId("progress-bar")
        .querySelector(".animate-progress-fill"),
    ).not.toBeInTheDocument();
    tap(250);
    expect(screen.getByText("Card P1")).toBeInTheDocument();
    // Without auto-advance there is nothing to pause.
    expect(screen.queryByTestId("play-pause")).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: " ", code: "Space" });
    expect(
      screen.queryByRole("button", { name: "Play" }),
    ).not.toBeInTheDocument();
  });

  it("closes the story with the close button, also from the summary", () => {
    const onClose = vi.fn();
    renderStory(CARDS, onClose);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Card P0")).toBeInTheDocument();
    for (let index = 0; index < 4; index += 1) {
      fireEvent.keyDown(window, { key: "ArrowRight" });
    }

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("goes back from the summary like from any card", () => {
    renderStory();
    for (let index = 0; index < 4; index += 1) {
      fireEvent.keyDown(window, { key: "ArrowRight" });
    }

    expect(screen.getByText(/^Summary/)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("Card C3")).toBeInTheDocument();
  });

  it("ignores taps on buttons in a card, but not next to them", () => {
    renderStory([
      card("P1", Chapter.Plays, 6000, {
        content: (
          <div data-testid="panel">
            <button type="button">Badge</button>
          </div>
        ),
      }),
      card("P2", Chapter.Plays, 6000),
      ...CARDS.slice(-1),
    ]);
    surface();
    const badge = screen.getByRole("button", { name: "Badge" });
    fireEvent.pointerDown(badge, { clientX: 380, clientY: 300 });
    fireEvent.pointerUp(badge, { clientX: 380, clientY: 300 });
    expect(screen.queryByText("Card P2")).not.toBeInTheDocument();
    const panel = screen.getByTestId("panel");
    fireEvent.pointerDown(panel, { clientX: 380, clientY: 300 });
    fireEvent.pointerUp(panel, { clientX: 380, clientY: 300 });
    expect(screen.getByText("Card P2")).toBeInTheDocument();
  });

  it("restarts at the first card from the summary", () => {
    renderStory();
    for (let index = 0; index < 4; index += 1) {
      fireEvent.keyDown(window, { key: "ArrowRight" });
    }

    fireEvent.click(screen.getByText(/^Summary/));
    expect(screen.getByText("Card P0")).toBeInTheDocument();
  });

  it("names the story and has no control to change year or player", () => {
    renderStory();
    expect(
      screen.getByRole("region", { name: "Nora's 2026" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(
      screen.queryByText(/year|player/i, { selector: "button" }),
    ).not.toBeInTheDocument();
  });
});

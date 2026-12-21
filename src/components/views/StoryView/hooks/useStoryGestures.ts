import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useRef,
} from "react";

const HOLD_DELAY_MS = 200;
const SWIPE_MIN_PX = 40;

/** Marks a card area whose taps, swipes and holds don't navigate the story. */
export const NO_STORY_TAP_ATTRIBUTE = "data-no-story-tap";

export interface Point {
  x: number;
  y: number;
}

interface Press extends Point {
  holdTimer: number;
  isHold: boolean;
}

interface StoryGestureHandlers {
  /** Gets the tap point, where the next card reveals from; none for swipes. */
  onNext: (point?: Point) => void;
  onBack: (point?: Point) => void;
  onHoldPauseChange: (isHoldPaused: boolean) => void;
}

/** Taps on the left third and right swipes go back, other taps and swipes go next; holding pauses. */
export function useStoryGestures(
  surfaceRef: RefObject<HTMLElement | null>,
  { onNext, onBack, onHoldPauseChange }: StoryGestureHandlers,
) {
  const pressRef = useRef<Press | null>(null);

  const toLocalPoint = (event: ReactPointerEvent): Point => {
    const rect = surfaceRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onPointerDown = (event: ReactPointerEvent) => {
    if (
      (event.target as HTMLElement).closest(
        `button, a, [${NO_STORY_TAP_ATTRIBUTE}]`,
      )
    ) {
      return;
    }

    // A mouse released outside the card would leave the story held.
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const point = toLocalPoint(event);
    const holdTimer = window.setTimeout(() => {
      if (pressRef.current) {
        pressRef.current.isHold = true;
        onHoldPauseChange(true);
      }
    }, HOLD_DELAY_MS);
    pressRef.current = { ...point, holdTimer, isHold: false };
  };

  const endPress = (event: ReactPointerEvent, isCancelled: boolean) => {
    const press = pressRef.current;
    if (!press) {
      return;
    }

    pressRef.current = null;
    window.clearTimeout(press.holdTimer);
    if (press.isHold) {
      onHoldPauseChange(false);
      return;
    }

    if (isCancelled) {
      return;
    }

    const point = toLocalPoint(event);
    const swipeDistance = point.x - press.x;
    if (Math.abs(swipeDistance) > SWIPE_MIN_PX) {
      if (swipeDistance < 0) {
        onNext();
      } else {
        onBack();
      }

      return;
    }

    const width = surfaceRef.current!.getBoundingClientRect().width;
    if (point.x < width / 3) {
      onBack(point);
    } else {
      onNext(point);
    }
  };

  return {
    onPointerDown,
    onPointerUp: (event: ReactPointerEvent) => endPress(event, false),
    onPointerCancel: (event: ReactPointerEvent) => endPress(event, true),
  };
}

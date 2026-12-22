import {
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useRef,
} from "react";

import { useEventListener } from "@/hooks/useEventListener";

const HOLD_DELAY_MS = 200;
const SWIPE_MIN_PX = 40;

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

function isOnControl(event: { target: EventTarget | null }): boolean {
  return (event.target as HTMLElement).closest("button, a") !== null;
}

/** Taps on the left third and right swipes go back, other taps and swipes go next; holding pauses. */
export function useStoryGestures(
  surfaceRef: RefObject<HTMLElement | null>,
  { onNext, onBack, onHoldPauseChange }: StoryGestureHandlers,
) {
  const pressRef = useRef<Press | null>(null);

  // Stops the browser's own long press, which vibrates after the hold has already paused.
  // React's onTouchStart is passive, so it can't prevent the default.
  useEventListener(surfaceRef, "touchstart", (event) => {
    if (!isOnControl(event)) {
      event.preventDefault();
    }
  });

  const toLocalPoint = (event: ReactPointerEvent): Point => {
    const rect = surfaceRef.current!.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const onPointerDown = (event: ReactPointerEvent) => {
    if (isOnControl(event)) {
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

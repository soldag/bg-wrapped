import { flushSync } from "react-dom";

interface ViewAnimation {
  keyframes: Keyframe[];
  duration: number;
}

/**
 * Runs a state update as a view transition that reveals the new view with
 * `animation`, or as index.css defines without one.
 */
export function withViewTransition(
  update: () => void,
  animation?: ViewAnimation,
) {
  // Missing in Safari < 18, Firefox < 144 and Chrome < 111.
  if (!("startViewTransition" in document)) {
    update();
    return;
  }

  // The browser captures the new view as soon as the callback returns.
  // eslint-disable-next-line @eslint-react/dom-no-flush-sync
  const transition = document.startViewTransition(() => flushSync(update));
  if (!animation) {
    return;
  }

  transition.ready.then(
    () =>
      document.documentElement.animate(animation.keyframes, {
        duration: animation.duration,
        pseudoElement: "::view-transition-new(root)",
      }),
    // The browser skipped the transition, e.g. in a hidden tab.
    () => {},
  );
}

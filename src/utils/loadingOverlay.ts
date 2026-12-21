export const LOADING_DELAY_MS = 150;
export const LOADING_MIN_VISIBLE_MS = 600;

export interface LoadingCallbacks {
  onShow: () => void;
  onHide: () => void;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Long tasks must yield (see `yieldToBrowser`) so the show timer can fire. */
export async function withLoadingOverlay<T>(
  task: () => Promise<T>,
  { onShow, onHide }: LoadingCallbacks,
): Promise<T> {
  let shownAt: number | undefined;
  const timer = setTimeout(() => {
    shownAt = Date.now();
    onShow();
  }, LOADING_DELAY_MS);

  try {
    return await task();
  } finally {
    clearTimeout(timer);
    if (shownAt !== undefined) {
      const remaining = shownAt + LOADING_MIN_VISIBLE_MS - Date.now();
      if (remaining > 0) {
        await wait(remaining);
      }

      onHide();
    }
  }
}

/** Lets the browser render and run timers before work continues. */
export function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

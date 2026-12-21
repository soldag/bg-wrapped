import { createContext, use } from "react";

export interface StoryPlayback {
  pause: () => void;
}

export const StoryPlaybackContext = createContext<StoryPlayback>({
  pause: () => {},
});

/** Controls of the running story, such as pausing it. */
export function useStoryPlayback(): StoryPlayback {
  return use(StoryPlaybackContext);
}

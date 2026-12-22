import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Whether the device is a phone held in landscape; updates when it is rotated. */
export function useIsPhoneLandscape(): boolean {
  // The height excludes tablets, the pointer low desktop windows.
  return useMediaQuery(
    "(orientation: landscape) and (pointer: coarse) and (max-height: 500px)",
  );
}

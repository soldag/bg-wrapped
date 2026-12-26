import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Whether the main input is a mouse or trackpad rather than touch. */
export function useHasMouse(): boolean {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}

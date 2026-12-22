import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Whether the user asks for reduced motion; updates when the setting changes. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

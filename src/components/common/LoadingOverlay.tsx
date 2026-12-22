import { clsx } from "clsx";
import type { ReactNode } from "react";

import { CHAPTER_BG, CHAPTER_ORDER } from "@/types/chapters";

interface LoadingOverlayProps {
  label: ReactNode;
}

export default function LoadingOverlay({ label }: LoadingOverlayProps) {
  return (
    <div
      role="status"
      className="absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center gap-9 bg-ink p-6 text-paper"
    >
      <div className="flex h-25 items-end gap-2" aria-hidden="true">
        {CHAPTER_ORDER.map((chapter, index) => (
          <span
            key={chapter}
            className={clsx(
              "block size-8 animate-hop rounded-cell",
              CHAPTER_BG[chapter],
            )}
            style={
              {
                animationDelay: `${index * 110}ms`,
                "--hop-rotate": index % 2 ? "-14deg" : "14deg",
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <p className="text-center font-display text-fluid-md leading-none font-extrabold text-balance uppercase">
        {label}
      </p>
    </div>
  );
}

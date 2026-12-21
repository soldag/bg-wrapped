import { clsx } from "clsx";
import type { ReactNode } from "react";

import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";

interface PaperPanelProps {
  children: ReactNode;
  className?: string;
  animationOrder?: number;
}

export default function PaperPanel({
  children,
  className,
  animationOrder,
}: PaperPanelProps) {
  return (
    <div
      className={clsx(
        "rounded-panel bg-paper px-4 py-4",
        animationOrder !== undefined && "animate-grow-in",
        className,
      )}
      style={
        animationOrder === undefined
          ? undefined
          : getStaggerStyle(animationOrder)
      }
    >
      {children}
    </div>
  );
}

import { clsx } from "clsx";
import type { ReactNode } from "react";

import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";
import { CHAPTER_TEXT, type Chapter } from "@/types/chapters";

interface FactBoxProps {
  chapter: Chapter;
  fact: string;
  label?: ReactNode;
  animationOrder?: number;
}

export default function FactBox({
  chapter,
  fact,
  label,
  animationOrder = 3,
}: FactBoxProps) {
  return (
    <div
      className="flex origin-left animate-grow-in items-baseline gap-3 rounded-row bg-ink px-4 py-3 text-paper"
      style={getStaggerStyle(animationOrder)}
    >
      <span
        className={clsx(
          "flex-none font-display text-display-md leading-heading font-extrabold",
          CHAPTER_TEXT[chapter],
        )}
      >
        {fact}
      </span>
      {label && <span className="text-note font-bold">{label}</span>}
    </div>
  );
}

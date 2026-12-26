import { clsx } from "clsx";
import type { CSSProperties, ReactNode, Ref } from "react";

import { CHAPTER_BG, type Chapter } from "@/types/chapters";

interface CardShellProps {
  chapter: Chapter;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLDivElement>;
}

export default function CardShell({
  chapter,
  children,
  className,
  style,
  ref,
}: CardShellProps) {
  return (
    <div
      ref={ref}
      className={clsx(
        "@container absolute inset-0 flex flex-col gap-3 overflow-hidden px-4 pt-20 pb-5 text-ink",
        CHAPTER_BG[chapter],
        className,
      )}
      style={style}
    >
      {children}
    </div>
  );
}

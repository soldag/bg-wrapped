import type { ReactNode } from "react";

import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";

interface NoteProps {
  children: ReactNode;
  animationOrder?: number;
}

export default function Note({ children, animationOrder = 4 }: NoteProps) {
  return (
    <p
      className="smooth-edges w-fit max-w-full -rotate-[1.5deg] animate-grow-in self-start rounded-tile bg-ink px-4 py-2 text-note font-bold text-paper"
      style={getStaggerStyle(animationOrder)}
    >
      {children}
    </p>
  );
}

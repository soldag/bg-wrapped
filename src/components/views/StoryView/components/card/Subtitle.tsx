import type { ReactNode } from "react";

import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";

interface SubtitleProps {
  children: ReactNode;
}

export default function Subtitle({ children }: SubtitleProps) {
  return (
    <p
      className="mt-2 animate-lift-in text-lead font-bold text-pretty"
      style={getStaggerStyle(3)}
    >
      {children}
    </p>
  );
}

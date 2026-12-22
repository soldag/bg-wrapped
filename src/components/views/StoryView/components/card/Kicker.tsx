import type { ReactNode } from "react";

import { getStaggerStyle } from "@/components/views/StoryView/utils/styles";

interface KickerProps {
  children: ReactNode;
}

export default function Kicker({ children }: KickerProps) {
  return (
    <span
      className="kicker absolute top-10 right-22 left-4 flex h-8 animate-lift-in items-center"
      style={getStaggerStyle(0)}
    >
      <span className="truncate">{children}</span>
    </span>
  );
}

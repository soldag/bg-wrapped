import type { ReactNode } from "react";

interface SubtitleProps {
  children: ReactNode;
}

export default function Subtitle({ children }: SubtitleProps) {
  return <p className="mt-2 text-lead font-bold text-pretty">{children}</p>;
}

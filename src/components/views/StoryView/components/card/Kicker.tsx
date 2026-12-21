import type { ReactNode } from "react";

interface KickerProps {
  children: ReactNode;
}

export default function Kicker({ children }: KickerProps) {
  return (
    <span className="kicker absolute top-10 right-22 left-4 flex h-8 items-center">
      <span className="truncate">{children}</span>
    </span>
  );
}

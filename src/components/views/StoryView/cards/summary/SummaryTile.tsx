import { clsx } from "clsx";
import type { ReactNode } from "react";

interface SummaryTileProps {
  title: ReactNode;
  aside?: ReactNode;
  colorClassName: string;
  isFilled?: boolean;
  children: ReactNode;
}

export default function SummaryTile({
  title,
  aside,
  colorClassName,
  isFilled = false,
  children,
}: SummaryTileProps) {
  return (
    <div
      className={clsx(
        "flex flex-col gap-2 rounded-tile p-3 text-ink",
        colorClassName,
        isFilled && "min-h-0 flex-1",
      )}
    >
      <div className="flex items-baseline gap-1">
        <span className="eyebrow">{title}</span>
        {aside && (
          <span className="text-micro/none font-semibold opacity-60">
            {aside}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

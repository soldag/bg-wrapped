import { clsx } from "clsx";
import type { ReactNode } from "react";

interface ChoiceRowProps {
  isSelected: boolean;
  onSelect: () => void;
  title: ReactNode;
  tag?: ReactNode;
  detail: ReactNode;
}

export default function ChoiceRow({
  isSelected,
  onSelect,
  title,
  tag,
  detail,
}: ChoiceRowProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={onSelect}
      className={clsx(
        "flex h-11 w-full items-center justify-between gap-2 rounded-tile border-3 border-ink pr-3 pl-4 text-left",
        isSelected ? "bg-ink text-paper" : "bg-paper text-ink",
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <span className="accent-room -mb-1 truncate pb-1 font-display text-display-2xs/none font-extrabold uppercase">
          {title}
        </span>
        {tag && (
          <span className="flex-none rounded-pill bg-profile px-2 py-1 text-micro/none font-extrabold tracking-caps text-ink uppercase">
            {tag}
          </span>
        )}
      </span>
      <span className="flex flex-none items-center gap-2">
        <span className="text-chip/none font-bold tabular-nums">{detail}</span>
        <span
          className={clsx(
            "flex size-5 items-center justify-center rounded-full border-[2.5px]",
            isSelected ? "border-paper" : "border-ink",
          )}
          aria-hidden="true"
        >
          <span
            className={clsx("size-2 rounded-full", isSelected && "bg-profile")}
          />
        </span>
      </span>
    </button>
  );
}

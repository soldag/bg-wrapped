import type { ReactNode } from "react";

import { useFormat } from "@/hooks/useFormat";
import type { IsoDate } from "@/utils/date";

enum Align {
  Start = "start",
  End = "end",
}

interface TimelineEndProps {
  date: IsoDate;
  align: Align;
}

function TimelineEnd({ date, align }: TimelineEndProps) {
  const { formatDate } = useFormat();

  return (
    <div className={align === Align.End ? "text-right" : ""}>
      <div className="font-display text-display-2xs/none font-extrabold uppercase">
        {formatDate(date, { year: "numeric", month: "short", day: "numeric" })}
      </div>
    </div>
  );
}

interface TimelineProps {
  label: ReactNode;
  start: IsoDate;
  end: IsoDate;
}

export default function Timeline({ label, start, end }: TimelineProps) {
  return (
    <div className="flex flex-col gap-3" data-testid="timeline">
      <p className="text-body font-extrabold">{label}</p>
      <div>
        <div className="flex items-center" aria-hidden="true">
          <span className="size-4 flex-none rounded-full bg-ink" />
          <span className="mx-1 h-0 flex-1 border-t-3 border-dashed border-ink" />
          <span className="size-4 flex-none rounded-full bg-ink" />
        </div>
        <div className="mt-2 flex justify-between gap-3">
          <TimelineEnd align={Align.Start} date={start} />
          <TimelineEnd align={Align.End} date={end} />
        </div>
      </div>
    </div>
  );
}

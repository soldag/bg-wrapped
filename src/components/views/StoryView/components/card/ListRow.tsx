import type { ReactNode } from "react";

import GameThumbnail from "@/components/views/StoryView/components/card/GameThumbnail";
import type { Game } from "@/data/model";
import type { Chapter } from "@/types/chapters";

export interface ListEntry {
  key: string | number;
  game?: Game;
  title: string;
  detail?: ReactNode;
  value?: string;
  unit?: ReactNode;
}

interface ListRowProps extends Omit<ListEntry, "key"> {
  chapter: Chapter;
  rank?: number;
}

export default function ListRow({
  chapter,
  rank,
  game,
  title,
  detail,
  value,
  unit,
}: ListRowProps) {
  return (
    <div className="flex items-center gap-2 rounded-row bg-paper px-3 py-2">
      {rank !== undefined && (
        <span className="w-6 shrink-0 font-display text-display-sm leading-heading font-extrabold">
          {rank}
        </span>
      )}
      {game && (
        <GameThumbnail
          game={game}
          chapter={chapter}
          className="size-12 text-lead"
        />
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 text-body/snug font-bold hyphens-auto">
          {title}
        </span>
        {detail && (
          <span className="text-detail font-semibold opacity-70">{detail}</span>
        )}
      </span>
      <span className="shrink-0 text-right">
        {value && (
          <>
            <span className="block font-display text-display-xs font-extrabold">
              {value}
            </span>
            <span className="block text-micro/relaxed font-bold tracking-caps uppercase">
              {unit}
            </span>
          </>
        )}
      </span>
    </div>
  );
}

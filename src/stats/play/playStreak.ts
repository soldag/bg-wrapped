import { countBy } from "@/data/ranking";
import { getYearPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays } from "@/utils/date";

export interface DayRun {
  days: number;
  start: IsoDate;
  end: IsoDate;
}

interface DayStreak extends DayRun {
  playsPerDay: number[];
}

export interface PlayStreak {
  streak: DayStreak;
  /** Longest gap between two play days; `start` and `end` are those days. */
  gap?: DayRun;
}

/** The longest run of consecutive play days, and the longest gap between play days. */
export const computePlayStreak: StatFn<PlayStreak> = (
  dataset,
  year,
  subjectId,
) => {
  const playsByDay = countBy(
    getYearPlays(dataset, year, subjectId).map((play) => play.date),
  );
  const days = [...playsByDay.keys()];
  if (days.length === 0) {
    return null;
  }

  let streak: DayRun = { days: 1, start: days[0], end: days[0] };
  let current: DayRun = { ...streak };
  let gap: DayRun | undefined;

  for (let index = 1; index < days.length; index += 1) {
    const previous = days[index - 1];
    const day = days[index];
    const distance = diffDays(previous, day);
    if (distance === 1) {
      current = { ...current, days: current.days + 1, end: day };
    } else {
      current = { days: 1, start: day, end: day };
      const gapDays = distance - 1;
      if (!gap || gapDays > gap.days) {
        gap = { days: gapDays, start: previous, end: day };
      }
    }

    if (current.days > streak.days) {
      streak = current;
    }
  }

  const first = days.indexOf(streak.start);
  return {
    streak: {
      ...streak,
      playsPerDay: days
        .slice(first, first + streak.days)
        .map((day) => playsByDay.get(day)!),
    },
    gap,
  };
};

import type { Play } from "@/data/model";
import { comparePlayers } from "@/data/ranking";
import { getSharedPlays } from "@/stats/context";
import type { StatFn } from "@/stats/types";
import { type IsoDate, diffDays, getWeekStart, getYear } from "@/utils/date";

/** The shortest run that a holiday or a few visits can't explain. */
const MIN_WEEKS = 4;

export interface StandingDate {
  playerId: number;
  weeks: number;
  plays: number;
  start: IsoDate;
  end: IsoDate;
}

/** How many calendar weeks lie between the dates; 0 within the same week. */
function diffWeeks(from: IsoDate, to: IsoDate): number {
  return diffDays(getWeekStart(from), getWeekStart(to)) / 7;
}

/** Splits chronological plays wherever a week without a play lies in between. */
function toWeeklyRuns(plays: Play[]): Play[][] {
  const runs: Play[][] = [];
  for (const play of plays) {
    const run = runs.at(-1);
    if (run && diffWeeks(run.at(-1)!.date, play.date) <= 1) {
      run.push(play);
    } else {
      runs.push([play]);
    }
  }

  return runs;
}

/** The longest run of weeks in a row with the same co-player. */
export const computeStandingDate: StatFn<StandingDate> = (
  dataset,
  year,
  subjectId,
) => {
  const [longest] = getSharedPlays(dataset, subjectId)
    .entries()
    .flatMap(([playerId, plays]) =>
      toWeeklyRuns(plays.filter((play) => getYear(play.date) === year)).map(
        (run) => {
          const start = run[0].date;
          const end = run.at(-1)!.date;
          return {
            playerId,
            weeks: diffWeeks(start, end) + 1,
            plays: run.length,
            start,
            end,
          };
        },
      ),
    )
    .toArray()
    .toSorted(
      (a, b) =>
        b.weeks - a.weeks ||
        b.plays - a.plays ||
        comparePlayers(dataset, a.playerId, b.playerId),
    );
  return longest && longest.weeks >= MIN_WEEKS ? longest : null;
};

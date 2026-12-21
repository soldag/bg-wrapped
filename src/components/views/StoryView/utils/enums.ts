/** Which distribution the busiest-period card shows. */
export enum Period {
  Month = "month",
  Weekday = "weekday",
}

/** What a game list holds, so translations can inflect "+ N more" (e.g. German weiteres/weiterer/weitere). */
export enum MoreKind {
  Game = "game",
  Win = "win",
  Person = "person",
}

/** What a streak cell shows: a game cover or a count. */
export enum StreakCellKind {
  Game = "game",
  Count = "count",
}

/** How a game thumbnail's initials fallback is drawn; Outlined adds a paper ring so it stands out on ink. */
export enum ThumbnailVariant {
  Plain = "plain",
  Outlined = "outlined",
}

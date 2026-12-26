import {
  AcquisitionSource,
  CollectionFlag,
  buildTimeline,
  isOwnedOn,
} from "@/data/collection";
import type { IsoDate } from "@/utils/date";

describe("collection history", () => {
  it("does not mistake the priority for flags (3002)", () => {
    const timeline = buildTimeline({ "20260809": 3002 }, undefined, false);
    expect(timeline.transitions).toEqual([
      { date: "2026-08-09", flag: CollectionFlag.Wishlist, isSet: true },
    ]);
  });

  it("detects a departure", () => {
    const timeline = buildTimeline(
      { "20220801": 1, "20260523": 128 },
      undefined,
      false,
    );
    expect(timeline.intervals).toEqual([
      {
        start: "2022-08-01",
        end: "2026-05-23",
        source: AcquisitionSource.FirstHistoryEntry,
      },
    ]);
    expect(isOwnedOn(timeline, "2026-05-22")).toBe(true);
    expect(isOwnedOn(timeline, "2026-05-23")).toBe(false);
  });

  it("uses AcquisitionDate before tracking start", () => {
    const timeline = buildTimeline({ "20210214": 1 }, "2018-09-08", true);
    expect(timeline.intervals[0]).toEqual({
      start: "2018-09-08",
      source: AcquisitionSource.AcquisitionDate,
    });
  });

  it("prefers AcquisitionDate over the sync date (attributed to 2025)", () => {
    const timeline = buildTimeline(
      { "20251201": 2, "20260109": 1 },
      "2025-12-18",
      true,
    );
    expect(timeline.intervals[0].start).toBe("2025-12-18");
  });

  it("uses the owned flag date without AcquisitionDate", () => {
    const timeline = buildTimeline(
      { "20250101": 2, "20260523": 1 },
      undefined,
      true,
    );
    expect(timeline.intervals[0]).toEqual({
      start: "2026-05-23",
      source: AcquisitionSource.History,
    });
  });

  it("counts a game owned now from its last entry, if that lacks the flag", () => {
    const timeline = buildTimeline(
      { "20250101": 2, "20260412": 0 },
      undefined,
      true,
    );
    expect(timeline.intervals).toEqual([
      { start: "2026-04-12", source: AcquisitionSource.History },
    ]);
  });

  it("ignores a departure of a game that is owned now", () => {
    const timeline = buildTimeline(
      { "20240310": 1, "20260412": 0 },
      undefined,
      true,
    );
    expect(timeline.intervals).toEqual([
      { start: "2024-03-10", source: AcquisitionSource.FirstHistoryEntry },
    ]);
  });

  it("replaces only the most recent ownership interval", () => {
    const timeline = buildTimeline(
      { "20200101": 1, "20210101": 128, "20250601": 129 },
      "2025-05-30",
      true,
    );
    expect(timeline.intervals.map((interval) => interval.start)).toEqual([
      "2020-01-01",
      "2025-05-30",
    ]);
  });
});

describe("re-acquisition", () => {
  it("treats a departure undone within 7 days as none", () => {
    const timeline = buildTimeline(
      { "20200901": 65, "20260305": 128, "20260306": 65, "20260821": 128 },
      "2020-08-12",
      false,
    );
    expect(
      timeline.intervals.map((interval) => [interval.start, interval.end]),
    ).toEqual([["2020-08-12", "2026-08-21"]]);
  });

  it("keeps a re-acquisition after more than 7 days", () => {
    const timeline = buildTimeline(
      { "20200901": 1, "20220610": 128, "20220710": 1 },
      undefined,
      true,
    );
    expect(
      timeline.intervals.map((interval) => [interval.start, interval.end]),
    ).toEqual([
      ["2020-09-01", "2022-06-10"],
      ["2022-07-10", undefined],
    ]);
  });

  it("moves a stale AcquisitionDate to the first interval", () => {
    const timeline = buildTimeline(
      { "20200901": 65, "20250305": 128, "20260306": 65, "20260821": 128 },
      "2020-08-12",
      false,
    );
    expect(
      timeline.intervals.map((interval) => [interval.start, interval.end]),
    ).toEqual([
      ["2020-08-12", "2025-03-05"],
      ["2026-03-06", "2026-08-21"],
    ]);
  });
});

describe("mistaken ownership", () => {
  const countIntervals = (
    history: Record<string, number>,
    acquisitionDate?: IsoDate,
  ) => buildTimeline(history, acquisitionDate, false).intervals.length;

  it("ignores an ownership of up to 7 days that ended without a status", () => {
    expect(countIntervals({ "20260310": 1, "20260317": 0 })).toBe(0);
  });

  it("keeps a longer ownership", () => {
    expect(countIntervals({ "20260310": 1, "20260318": 0 })).toBe(1);
  });

  it("keeps an ownership that ended with a status", () => {
    expect(countIntervals({ "20260310": 1, "20260311": 128 })).toBe(1);
  });

  it("measures from the AcquisitionDate", () => {
    const history = { "20260310": 1, "20260311": 0 };
    expect(countIntervals(history, "2025-06-01")).toBe(1);
  });

  it("keeps the earlier ownership of the same game", () => {
    const timeline = buildTimeline(
      { "20200901": 1, "20220610": 128, "20260310": 1, "20260311": 0 },
      "2026-03-10",
      false,
    );
    expect(
      timeline.intervals.map((interval) => [interval.start, interval.end]),
    ).toEqual([["2020-09-01", "2022-06-10"]]);
  });
});

describe("glitched departure", () => {
  it("keeps the original AcquisitionDate for the first interval", () => {
    const timeline = buildTimeline(
      { "20200901": 1, "20210402": 128, "20210518": 1 },
      "2013-09-17",
      true,
    );
    expect(timeline.intervals.map((interval) => interval.start)).toEqual([
      "2013-09-17",
      "2021-05-18",
    ]);
  });
});

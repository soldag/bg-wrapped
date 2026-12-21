import { describe, expect, it } from "vitest";

import { DurationUnit, toDuration } from "@/utils/duration";

describe("toDuration", () => {
  it("keeps spans under a year in days", () => {
    expect(toDuration(25)).toEqual({ unit: DurationUnit.Days, days: 25 });
    expect(toDuration(365)).toEqual({ unit: DurationUnit.Days, days: 365 });
  });

  it("shows a year or more in years with one decimal", () => {
    expect(toDuration(366)).toEqual({ unit: DurationUnit.Years, years: 1 });
    expect(toDuration(500)).toEqual({ unit: DurationUnit.Years, years: 1.4 });
    expect(toDuration(950)).toEqual({ unit: DurationUnit.Years, years: 2.6 });
    expect(toDuration(4200)).toEqual({ unit: DurationUnit.Years, years: 11.5 });
  });
});

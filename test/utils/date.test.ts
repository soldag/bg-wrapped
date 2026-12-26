import {
  addDays,
  diffDays,
  getMonth,
  getWeekStart,
  getWeekday,
  getYear,
  isIsoDate,
  parseCompactDate,
  toIsoDate,
} from "@/utils/date";

describe("date helpers", () => {
  it("diffs days across a leap day", () => {
    expect(diffDays("2024-02-28", "2024-03-01")).toBe(2);
    expect(diffDays("2023-02-28", "2023-03-01")).toBe(1);
  });

  it("diffs days across a year boundary", () => {
    expect(diffDays("2025-12-31", "2026-01-01")).toBe(1);
    expect(diffDays("2026-01-01", "2025-12-31")).toBe(-1);
    expect(diffDays("2021-04-10", "2026-06-19")).toBe(1896);
  });

  it("does not shift across DST changes", () => {
    expect(diffDays("2026-03-28", "2026-03-30")).toBe(2);
    expect(diffDays("2026-10-24", "2026-10-26")).toBe(2);
  });

  it("adds days across leap years and year boundaries", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2025-02-28", 1)).toBe("2025-03-01");
    expect(addDays("2025-12-31", 1)).toBe("2026-01-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("returns ISO weekdays", () => {
    expect(getWeekday("2026-02-07")).toBe(6); // Saturday
    expect(getWeekday("2026-02-08")).toBe(7); // Sunday
    expect(getWeekday("2026-02-09")).toBe(1); // Monday
    expect(getWeekday("2024-02-29")).toBe(4); // Thursday
  });

  it("returns the Monday of the week", () => {
    expect(getWeekStart("2026-02-09")).toBe("2026-02-09"); // Monday
    expect(getWeekStart("2026-02-15")).toBe("2026-02-09"); // Sunday
    expect(getWeekStart("2026-01-01")).toBe("2025-12-29"); // Thursday
  });

  it("returns month and year", () => {
    expect(getMonth("2026-12-31")).toBe(12);
    expect(getMonth("2026-01-01")).toBe(1);
    expect(getYear("2026-01-01")).toBe(2026);
  });

  it("parses dates", () => {
    expect(toIsoDate("2026-11-01 17:42:15")).toBe("2026-11-01");
    expect(parseCompactDate("20240229")).toBe("2024-02-29");
    expect(parseCompactDate("20230229")).toBeNull();
    expect(parseCompactDate("2023")).toBeNull();
    expect(isIsoDate("2024-02-29")).toBe(true);
    expect(isIsoDate("2025-02-29")).toBe(false);
  });
});

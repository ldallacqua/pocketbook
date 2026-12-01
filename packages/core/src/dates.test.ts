import { describe, expect, it } from "vitest";
import { addDays, isBusinessDate, todayBusinessDate } from "./dates";

describe("business dates", () => {
  it.each(["2026-11-30", "2028-02-29", "2026-01-01", "2026-12-31"])("accepts %s", (value) => {
    expect(isBusinessDate(value)).toBe(true);
  });

  it.each([
    "2026-02-29",
    "2026-13-01",
    "2026-11-31",
    "2026-1-01",
    "30/11/2026",
    "2026-11-30T10:00:00Z",
    "",
    20261130,
    null,
  ])("rejects %j", (value) => {
    expect(isBusinessDate(value)).toBe(false);
  });

  it("knows today in São Paulo, not in UTC", () => {
    // 02:30 UTC on Dec 1st is still 23:30 on Nov 30th in São Paulo (UTC−3, no DST).
    expect(todayBusinessDate(new Date("2026-12-01T02:30:00Z"))).toBe("2026-11-30");
    expect(todayBusinessDate(new Date("2026-12-01T03:00:00Z"))).toBe("2026-12-01");
  });

  it("adds days across months, years and leap days", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-11-30", -60)).toBe("2026-10-01");
  });
});

import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  daysBetween,
  isBusinessDate,
  isMonth,
  monthOf,
  monthRange,
  todayBusinessDate,
} from "./dates";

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

describe("months", () => {
  it("knows a month when it sees one", () => {
    expect(isMonth("2026-11")).toBe(true);
    expect(isMonth("2026-13")).toBe(false);
    expect(isMonth("2026-1")).toBe(false);
    expect(isMonth("1899-12")).toBe(false);
    expect(isMonth(202611)).toBe(false);
  });

  it("moves across years", () => {
    expect(addMonths("2026-11", 1)).toBe("2026-12");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-11", -23)).toBe("2024-12");
    expect(() => addMonths("1900-01", -1)).toThrow();
  });

  it("covers every day of the month, leap years included", () => {
    expect(monthRange("2026-11")).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(monthRange("2028-02")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
    expect(monthRange("2026-02")).toEqual({ from: "2026-02-01", to: "2026-02-28" });
    expect(monthOf("2026-11-30")).toBe("2026-11");
  });

  it("counts days between two dates", () => {
    expect(daysBetween("2026-11-01", "2026-11-30")).toBe(29);
    expect(daysBetween("2026-11-30", "2026-11-01")).toBe(-29);
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
  });
});

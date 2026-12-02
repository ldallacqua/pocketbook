import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDayLabel,
  formatDayMonth,
  formatInstant,
  formatMonthLabel,
  parseTimestamp,
} from "./dates";

const words = { today: "Hoje", yesterday: "Ontem" };

describe("date labels", () => {
  it("names today and yesterday, then the weekday and date", () => {
    expect(formatDayLabel("2026-11-30", "2026-11-30", "pt-BR", words)).toBe("Hoje");
    expect(formatDayLabel("2026-11-29", "2026-11-30", "pt-BR", words)).toBe("Ontem");
    expect(formatDayLabel("2026-11-27", "2026-11-30", "pt-BR", words)).toBe("sex., 27 de nov.");
    expect(formatDayLabel("2026-11-27", "2026-11-30", "en", words)).toBe("Fri, Nov 27");
  });

  it("adds the year to months of other years", () => {
    expect(formatMonthLabel("2026-11", "2026-11-30", "pt-BR")).toBe("novembro");
    expect(formatMonthLabel("2025-12", "2026-01-02", "pt-BR")).toBe("dezembro de 2025");
    expect(formatMonthLabel("2025-12", "2026-01-02", "en")).toBe("December 2025");
  });

  it("formats calendar days the same in any server time zone", () => {
    expect(formatDate("2026-11-12", "pt-BR")).toBe("12/11/2026");
    expect(formatDate("2026-11-12", "en")).toBe("11/12/2026");
    expect(formatDayMonth("2026-01-01", "pt-BR")).toBe("01/01");
  });

  it("shows instants in São Paulo time", () => {
    expect(parseTimestamp("2026-11-30 17:02:11.123456+00").toISOString()).toBe(
      "2026-11-30T17:02:11.123Z",
    );
    expect(formatInstant("2026-11-30 17:02:11.123456+00", "pt-BR")).toEqual({
      date: "30/11/2026",
      time: "14:02",
    });
    expect(formatInstant("2026-12-01 02:30:00+00", "pt-BR")).toEqual({
      date: "30/11/2026",
      time: "23:30",
    });
  });
});

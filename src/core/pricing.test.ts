import { describe, expect, it } from "vitest";
import {
  applyCarryOverCredit,
  applyPreMonthDeductions,
  computeBaseCost,
  computeMemberMonthCost,
  oneTimeAttendancePrice,
  renderMonthStartEmail,
  sessionsInMonth,
  weekdayCountForm,
  weekdayGroupLabel,
  type Weekday,
} from "./pricing";

describe("sessionsInMonth", () => {
  it("counts weekday occurrences in a month with no closures", () => {
    // June 2026 has exactly 5 Mondays (1, 8, 15, 22, 29)
    const result = sessionsInMonth(2026, 6, 1, []);
    expect(result.sessionCount).toBe(5);
    expect(result.sessionDates).toEqual(["2026-06-01", "2026-06-08", "2026-06-15", "2026-06-22", "2026-06-29"]);
  });

  it("excludes only closure dates matching the group's weekday", () => {
    // 2026-06-04 is a Thursday; should not affect Monday's count
    const monday = sessionsInMonth(2026, 6, 1, ["2026-06-04"]);
    expect(monday.sessionCount).toBe(5);
    expect(monday.excludedClosures).toEqual([]);

    const thursday = sessionsInMonth(2026, 6, 4, ["2026-06-04"]);
    expect(thursday.sessionCount).toBe(3);
    expect(thursday.excludedClosures).toEqual(["2026-06-04"]);
  });

  it("handles multiple closures on the same weekday", () => {
    const result = sessionsInMonth(2026, 6, 1, ["2026-06-01", "2026-06-08"]);
    expect(result.sessionCount).toBe(3);
  });

  it("handles a leap-year February", () => {
    // 2028 is a leap year; Feb 2028 has 29 days
    const result = sessionsInMonth(2028, 2, 2, []); // Wednesdays
    expect(result.sessionDates[result.sessionDates.length - 1]).toBe("2028-02-29");
  });

  it("is timezone-safe (date-only, not local Date arithmetic)", () => {
    const result = sessionsInMonth(2026, 1, 0, []); // Sundays in Jan 2026
    for (const date of result.sessionDates) {
      expect(date).toMatch(/^2026-01-\d{2}$/);
    }
  });
});

describe("cost pipeline", () => {
  it("computes base cost as sessions × unit price", () => {
    expect(computeBaseCost(5, 45)).toBe(225);
  });

  it("deducts pre-month absences at the unit price, floored at 0", () => {
    expect(applyPreMonthDeductions(225, 45, 1)).toBe(180);
    expect(applyPreMonthDeductions(90, 45, 5)).toBe(0); // over-deduction floors at 0, doesn't go negative
  });

  it("applies carry-over credit, floored at 0", () => {
    expect(applyCarryOverCredit(180, 45)).toBe(135);
    expect(applyCarryOverCredit(30, 45)).toBe(0);
  });

  it("computes the full member/month breakdown", () => {
    const result = computeMemberMonthCost({
      sessionCount: 5,
      unitPrice: 45,
      preMonthAbsenceCount: 1,
      carryOverCredit: 0,
    });
    expect(result).toEqual({
      baseCost: 225,
      preMonthDeduction: 45,
      carryOverApplied: 0,
      finalCost: 180,
    });
  });

  it("one-time attendance is billed at the group's current per-session rate", () => {
    expect(oneTimeAttendancePrice(45)).toBe(45);
  });
});

describe("weekday Polish forms", () => {
  it("has a count form and group-label form for every weekday", () => {
    for (let w = 0; w <= 6; w++) {
      expect(weekdayCountForm(w as Weekday, 1)).toBeTruthy();
      expect(weekdayGroupLabel(w as Weekday)).toBeTruthy();
    }
  });

  it("selects singular / paucal (2-4) / genitive-plural (5+) by count, per Polish numeral-noun agreement", () => {
    // Monday: poniedziałek / poniedziałki / poniedziałków
    expect(weekdayCountForm(1, 1)).toBe("poniedziałek");
    expect(weekdayCountForm(1, 2)).toBe("poniedziałki");
    expect(weekdayCountForm(1, 4)).toBe("poniedziałki");
    expect(weekdayCountForm(1, 5)).toBe("poniedziałków");
    // 12-14 is genitive plural even though it ends in 2-4
    expect(weekdayCountForm(1, 12)).toBe("poniedziałków");
    expect(weekdayCountForm(1, 22)).toBe("poniedziałki");
  });
});

describe("renderMonthStartEmail — reproduces the real June 2026 template", () => {
  it("matches the manager's existing email numbers exactly", () => {
    const closureDates = ["2026-06-04", "2026-06-05"];
    const unitPrice = 45;

    const weekdays: Weekday[] = [1, 2, 3, 4, 5]; // Monday..Friday groups exist
    const weekdayBreakdowns = weekdays.map((weekday) => {
      const { sessionCount, excludedClosures } = sessionsInMonth(2026, 6, weekday, closureDates);
      return {
        weekday,
        sessionCount,
        unitPrice,
        totalCost: computeBaseCost(sessionCount, unitPrice),
        excludedClosureDates: excludedClosures,
      };
    });

    // Ground truth from yoga-start-of-the-new-month-email-template.md
    expect(weekdayBreakdowns).toEqual([
      { weekday: 1, sessionCount: 5, unitPrice: 45, totalCost: 225, excludedClosureDates: [] },
      { weekday: 2, sessionCount: 5, unitPrice: 45, totalCost: 225, excludedClosureDates: [] },
      { weekday: 3, sessionCount: 4, unitPrice: 45, totalCost: 180, excludedClosureDates: [] },
      { weekday: 4, sessionCount: 3, unitPrice: 45, totalCost: 135, excludedClosureDates: ["2026-06-04"] },
      { weekday: 5, sessionCount: 3, unitPrice: 45, totalCost: 135, excludedClosureDates: ["2026-06-05"] },
    ]);

    const email = renderMonthStartEmail({
      monthLabel: "czerwiec 2026",
      closureDates,
      weekdayBreakdowns,
      paymentDeadlineText: "Płatności dokonujemy przed ROZPOCZĘCIEM czerwca gotówką lub na numer konta",
    });

    expect(email).toContain("Grupy poniedziałkowe:\n225 zł za 5 poniedziałków");
    expect(email).toContain("Grupy wtorkowe:\n225 zł za 5 wtorków");
    expect(email).toContain("Grupy środowe:\n180 zł za 4 środy");
    expect(email).toContain("Grupy czwartkowe:\n135 zł za 3 czwartki");
    expect(email).toContain("Grupy piątkowe:\n135 zł za 3 piątki");
  });
});

import { addDays, endOfMonth, formatISO, getDay, startOfMonth } from "date-fns";

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday .. 6 = Saturday

export interface SessionsInMonthResult {
  sessionCount: number;
  sessionDates: string[];
  excludedClosures: string[];
}

// All dates operate as ISO date-only strings (YYYY-MM-DD) and are parsed via
// date-fns as UTC-anchored calendar dates, not JS `Date` local-time arithmetic —
// a phone browser in a different time zone than the server must not shift which
// weekday a date falls on.
export function sessionsInMonth(
  year: number,
  month: number, // 1-12
  weekday: Weekday,
  closureDates: string[],
): SessionsInMonthResult {
  const closureSet = new Set(closureDates);
  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const monthEnd = endOfMonth(monthStart);

  const sessionDates: string[] = [];
  const excludedClosures: string[] = [];

  for (let d = startOfMonth(monthStart); d <= monthEnd; d = addDays(d, 1)) {
    if (getDay(d) !== weekday) continue;
    const iso = formatISO(d, { representation: "date" });
    if (closureSet.has(iso)) {
      excludedClosures.push(iso);
    } else {
      sessionDates.push(iso);
    }
  }

  return { sessionCount: sessionDates.length, sessionDates, excludedClosures };
}

export function computeBaseCost(sessionCount: number, unitPrice: number): number {
  return round2(sessionCount * unitPrice);
}

export function applyPreMonthDeductions(baseCost: number, unitPrice: number, preMonthAbsenceCount: number): number {
  return Math.max(0, round2(baseCost - preMonthAbsenceCount * unitPrice));
}

export function applyCarryOverCredit(cost: number, carryOverCredit: number): number {
  return Math.max(0, round2(cost - carryOverCredit));
}

export interface MemberMonthCostInput {
  sessionCount: number;
  unitPrice: number;
  preMonthAbsenceCount: number;
  carryOverCredit: number;
}

export interface MemberMonthCostResult {
  baseCost: number;
  preMonthDeduction: number;
  carryOverApplied: number;
  finalCost: number;
}

export function computeMemberMonthCost(input: MemberMonthCostInput): MemberMonthCostResult {
  const { sessionCount, unitPrice, preMonthAbsenceCount, carryOverCredit } = input;
  const baseCost = computeBaseCost(sessionCount, unitPrice);
  const afterDeduction = applyPreMonthDeductions(baseCost, unitPrice, preMonthAbsenceCount);
  const preMonthDeduction = round2(baseCost - afterDeduction);
  const finalCost = applyCarryOverCredit(afterDeduction, carryOverCredit);
  const carryOverApplied = round2(afterDeduction - finalCost);

  return { baseCost, preMonthDeduction, carryOverApplied, finalCost };
}

export function oneTimeAttendancePrice(unitPrice: number): number {
  return unitPrice;
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// Polish count nouns decline by quantity, not just singular/plural: 1 takes the
// singular (accusative) form, 2-4 takes the nominative-plural ("paucal") form, and
// 5+ (and 0, and anything ending 12-14) takes the genitive-plural form. The
// template itself proves this: "4 środy" / "3 czwartki" (paucal) vs. "5
// poniedziałków" / "5 wtorków" (genitive) — a single fixed suffix would get the
// 2-4 cases wrong, so this is a lookup table of all three forms per weekday.
interface WeekdayForms {
  singular: string;
  paucal: string;
  genitivePlural: string;
}

const WEEKDAY_FORMS: Record<Weekday, WeekdayForms> = {
  0: { singular: "niedzielę", paucal: "niedziele", genitivePlural: "niedziel" },
  1: { singular: "poniedziałek", paucal: "poniedziałki", genitivePlural: "poniedziałków" },
  2: { singular: "wtorek", paucal: "wtorki", genitivePlural: "wtorków" },
  3: { singular: "środę", paucal: "środy", genitivePlural: "śród" },
  4: { singular: "czwartek", paucal: "czwartki", genitivePlural: "czwartków" },
  5: { singular: "piątek", paucal: "piątki", genitivePlural: "piątków" },
  6: { singular: "sobotę", paucal: "soboty", genitivePlural: "sobót" },
};

const WEEKDAY_GROUP_LABEL: Record<Weekday, string> = {
  0: "Grupy niedzielne",
  1: "Grupy poniedziałkowe",
  2: "Grupy wtorkowe",
  3: "Grupy środowe",
  4: "Grupy czwartkowe",
  5: "Grupy piątkowe",
  6: "Grupy sobotnie",
};

export function weekdayCountForm(weekday: Weekday, count: number): string {
  const forms = WEEKDAY_FORMS[weekday];
  const mod100 = count % 100;
  const mod10 = count % 10;

  if (count === 1) return forms.singular;
  if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return forms.paucal;
  return forms.genitivePlural;
}

export function weekdayGroupLabel(weekday: Weekday): string {
  return WEEKDAY_GROUP_LABEL[weekday];
}

/**
 * One line per weekday, not per individual group — since unit price is set
 * once per month (not per group), every group meeting on the same weekday
 * has an identical session count and cost, matching how the manager's
 * existing template collapses "Grupy poniedziałkowe" into a single line
 * even when several Monday groups exist.
 */
export interface WeekdayBreakdown {
  weekday: Weekday;
  sessionCount: number;
  unitPrice: number;
  totalCost: number;
  excludedClosureDates: string[];
}

export interface RenderMonthStartEmailInput {
  monthLabel: string; // e.g. "czerwiec 2026"
  closureDates: string[];
  weekdayBreakdowns: WeekdayBreakdown[];
  paymentDeadlineText: string;
}

export function renderMonthStartEmail(input: RenderMonthStartEmailInput): string {
  const { monthLabel, closureDates, weekdayBreakdowns, paymentDeadlineText } = input;

  const closuresLine =
    closureDates.length > 0
      ? `Dni wolne w ${monthLabel}: ${closureDates.join(", ")}.`
      : `W ${monthLabel} brak dni wolnych.`;

  const breakdownLines = weekdayBreakdowns
    .map(
      (w) =>
        `${weekdayGroupLabel(w.weekday)}:\n${w.totalCost} zł za ${w.sessionCount} ${weekdayCountForm(w.weekday, w.sessionCount)}`,
    )
    .join("\n\n");

  return [
    `Karnety na ${monthLabel}:`,
    "",
    breakdownLines,
    "",
    closuresLine,
    "",
    paymentDeadlineText,
    "",
    "Zasady:",
    "- Opłacenie karnetu = jego automatyczne przedłużenie, bez dodatkowego potwierdzenia.",
    "- Zgłoszona nieobecność przed rozpoczęciem miesiąca = koszt zajęć odliczony od karnetu.",
    "- Zgłoszona nieobecność w trakcie miesiąca (min. 3h przed zajęciami) = propozycja odrobienia zajęć; bez odrobienia koszt przepada.",
    "- Rezygnacja = zgłoszenie do prowadzącej z odpowiednim wyprzedzeniem.",
  ].join("\n");
}

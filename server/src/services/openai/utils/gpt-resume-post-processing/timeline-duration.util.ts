import { parseDateStr } from "../../../../utils/parse-date-str.util";
import type {
  HasIdAndTimeline,
  ParsedResume,
  Timeline,
  WorkExperienceItem,
} from "./post-processor-types.util";

export function calculateTimelineDuration(
  startStr: string | null | undefined,
  endStr: string | null | undefined
): { years: number; month: number } {
  if (!startStr) {
    return { years: 0, month: 0 };
  }

  const start = parseDateStr(startStr);

  const end = endStr ? parseDateStr(endStr) : null;

  if (!(start && end)) {
    return { years: 0, month: 0 };
  }

  const diffMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1;
  const years = Math.floor(Math.max(0, diffMonths) / 12);
  const months = Math.max(0, diffMonths) % 12;

  return { years, month: months };
}

export function normalizeEducationTimeline(timeline: Timeline): void {
  const start = timeline.Start?.trim();
  const end = timeline.End?.trim();
  if (end && (!start || start === end)) {
    const endYear = Number.parseInt(end, 10);
    if (!Number.isNaN(endYear)) {
      timeline.Start = String(endYear - 1);
      timeline.End = String(endYear);
    }
  }
}

function formatYearsMonths(years: number, months: number): string | null {
  if (years <= 0 && months <= 0) {
    return null;
  }
  const yearStr = years > 0 ? `${years} year${years > 1 ? "s" : ""}` : "";
  const monthStr = months > 0 ? `${months} month${months > 1 ? "s" : ""}` : "";
  if (yearStr && monthStr) {
    return `${yearStr} ${monthStr}`;
  }
  return yearStr || monthStr || null;
}

export function calculateProjectDuration(timeline: Timeline): string | null {
  const dur = calculateTimelineDuration(timeline.Start, timeline.End);
  return formatYearsMonths(dur.years, dur.month);
}

export function calculateItemDuration(item: HasIdAndTimeline): {
  years: number;
  month: number;
} {
  let duration = { years: 0, month: 0 };
  if (item.Timeline) {
    duration = calculateTimelineDuration(
      item.Timeline.Start,
      item.Timeline.End
    );
  }
  return duration;
}

export function getDurationTotalMonths(
  duration: { years: number; month: number } | string | null | undefined
): number {
  if (!duration || typeof duration === "string") {
    return 0;
  }
  return Math.max(0, duration.years) * 12 + Math.max(0, duration.month);
}

function addTimelineMonthsToSet(
  uniqueMonths: Set<string>,
  start: Date,
  end: Date
): void {
  const current = new Date(start.getFullYear(), start.getMonth(), 1);
  const targetEnd = new Date(end.getFullYear(), end.getMonth(), 1);

  while (current <= targetEnd) {
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    uniqueMonths.add(`${year}-${month}`);
    current.setMonth(current.getMonth() + 1);
  }
}

export function calculateTotalWorkExperience(result: ParsedResume): void {
  calculateTotalExperience(
    result,
    result.resume.WorkExperience || [],
    "TotalWorkExperience"
  );
}

export function calculateTotalInternshipExperience(result: ParsedResume): void {
  calculateTotalExperience(
    result,
    result.resume.Internships || [],
    "TotalInternshipExperience"
  );
}

function calculateTotalExperience(
  result: ParsedResume,
  items: WorkExperienceItem[],
  field: "TotalWorkExperience" | "TotalInternshipExperience"
): void {
  const uniqueMonths = new Set<string>();
  let undatedMonths = 0;

  for (const exp of items) {
    if (exp?.Timeline?.Start) {
      const start = parseDateStr(exp.Timeline.Start);

      const end = exp.Timeline.End ? parseDateStr(exp.Timeline.End) : null;

      if (start && end && start <= end) {
        addTimelineMonthsToSet(uniqueMonths, start, end);
      }
      continue;
    }

    undatedMonths += getDurationTotalMonths(exp.Duration);
  }

  const totalMonths = uniqueMonths.size + undatedMonths;

  if (!result.resume.About) {
    result.resume.About = {
      Name: null,
      Mobile: [],
      Email: null,
      Linkedin: null,
      About: null,
    };
  }
  result.resume.About[field] = {
    years: Math.floor(totalMonths / 12),
    month: totalMonths % 12,
  };
}

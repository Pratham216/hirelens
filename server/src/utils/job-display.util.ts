import {
  formatPostedDateDisplay,
  formatExperienceDisplay,
  formatJobHeaderDateDisplay,
  formatPostedOnDisplay,
} from "@hirelens/shared-utils/date-utils";
import {
  formatSalaryRangeDisplay,
  getSalaryPeriodLabel,
  splitCtcDisplay,
} from "@hirelens/shared-utils/money";

interface JobDisplaySource {
  min_salary_range?: string | number | null;
  max_salary_range?: string | number | null;
  salary_param?: string | null;
  should_salary_visible?: boolean | null;
  min_experience?: string | number | null;
  max_experience?: string | number | null;
  experience_param?: string | null;
  createdAt?: string | Date | null;
}

export interface JobDisplayFields {
  ctcDisplay: string;
  ctcAmountDisplay: string;
  ctcPeriodDisplay: string;
  salaryRangeDisplay: string;
  postedOnDisplay: string;
  postedOnDateDisplay: string;
  postedOnTimeDisplay: string;
  experienceDisplay: string;
  jobHeaderDateDisplay: string;
  salaryVisible: boolean;
}

export interface ListingDateDisplayFields {
  salaryDisplay: string;
  salaryRangeDisplay: string;
  salaryParamDisplay: string;
  postedDateDisplay: string;
  experienceDisplay: string;
  postedDaysAgo: number;
}

function toDisplayInput(job: JobDisplaySource) {
  return {
    min: job.min_salary_range ?? null,
    max: job.max_salary_range ?? null,
    salaryParam: job.salary_param ?? null,
    shouldVisible: job.should_salary_visible ?? undefined,
  };
}

function toCreatedMs(created: string | Date | null): number {
  if (created == null) {
    return Number.NaN;
  }
  if (created instanceof Date) {
    return created.getTime();
  }
  return new Date(created).getTime();
}

export type JobListingDisplayFields = JobDisplayFields & ListingDateDisplayFields;

export function buildJobListingDisplayFields(
  job: JobDisplaySource
): JobListingDisplayFields {
  const visible = (job.should_salary_visible ?? true) !== false;
  const input = toDisplayInput(job);
  const ctc = splitCtcDisplay(input);
  const rangeDisplay = formatSalaryRangeDisplay(input);
  const experienceDisplay = formatExperienceDisplay(
    job.min_experience ?? null,
    job.max_experience ?? null,
    job.experience_param ?? null
  );
  const created = job.createdAt ?? null;
  const createdMs = toCreatedMs(created);
  const posted = formatPostedOnDisplay(created);
  return {
    ctcDisplay: ctc.text,
    ctcAmountDisplay: ctc.amount,
    ctcPeriodDisplay: ctc.period,
    salaryRangeDisplay: rangeDisplay,
    postedOnDisplay: posted.text,
    postedOnDateDisplay: posted.datePart,
    postedOnTimeDisplay: posted.timePart,
    experienceDisplay,
    jobHeaderDateDisplay: formatJobHeaderDateDisplay(
      created == null ? null : String(created)
    ),
    salaryVisible: visible,
    salaryDisplay: rangeDisplay,
    salaryParamDisplay: getSalaryPeriodLabel(job.salary_param ?? null),
    postedDateDisplay: formatPostedDateDisplay(created),
    postedDaysAgo:
      Number.isFinite(createdMs) && createdMs > 0
        ? Math.max(
            0,
            Math.floor((Date.now() - createdMs) / (1000 * 60 * 60 * 24))
          )
        : 0,
  };
}

export function buildJobDisplayFields(job: JobDisplaySource): JobDisplayFields {
  const {
    salaryDisplay: _salaryDisplay,
    salaryParamDisplay: _salaryParamDisplay,
    postedDateDisplay: _postedDateDisplay,
    postedDaysAgo: _postedDaysAgo,
    ...base
  } = buildJobListingDisplayFields(job);
  return base;
}


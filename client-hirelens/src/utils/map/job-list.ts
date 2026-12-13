import type { JobData, MappedJob } from "@/types/job";

const HTML_TAG_REGEX = /<[^>]*>/g;
const WHITESPACE_REGEX = /\s+/g;
function stripHtmlDescription(html: string | undefined): string {
  if (!html) {
    return "";
  }
  return html
    .replace(HTML_TAG_REGEX, " ")
    .replace(WHITESPACE_REGEX, " ")
    .trim();
}
interface SkillGroupItem {
  priority?: string;
  shortFormOfSkill?: string;
  skill?: string;
}
function tryAddSkill(
  item: SkillGroupItem,
  priority: string,
  seen: Set<string>,
  skills: string[]
): boolean {
  if (item.priority !== priority) {
    return false;
  }
  const label = (item.shortFormOfSkill || item.skill || "").trim();
  if (!label) {
    return false;
  }
  const key = label.toLowerCase();
  if (seen.has(key)) {
    return false;
  }
  seen.add(key);
  skills.push(label);
  return true;
}
function extractSkillsByPriority(
  job: JobData,
  priority: "Very Important" | "Important",
  limit = 6
): string[] {
  const grading = job.jdGrading;
  if (!grading) {
    return [];
  }

  const skillGroups = [
    grading.technicalSkills,
    grading.experience,
    grading.education,
    grading.softSkills,
  ];

  const skills: string[] = [];
  const seen = new Set<string>();

  for (const group of skillGroups) {
    if (!group) {
      continue;
    }
    for (const item of group) {
      const added = tryAddSkill(item, priority, seen, skills);
      if (added && skills.length >= limit) {
        return skills;
      }
    }
  }

  return skills;
}
export interface AdaptJobsToMappedJobsParams {
  userName: string;
  organization?: string;
}
export function adaptJobsToMappedJobs(
  jobData: JobData[],
  params: AdaptJobsToMappedJobsParams
): MappedJob[] {
  return jobData.map((job) => {
    const company = job.organizationProfileName || params.organization || "";
    const location = job.job_location || "";
    const subtitle = [company, location].filter(Boolean).join(" | ");
    return {
      id: job._id,
      JobId: job.job_code,
      Title: {
        title: job.job_title,
        subtitle,
        status: (job.status || "").trim(),
      },
      JobPreview: job._id,
      Candidates: job.candidates,
      PostedBy: params.userName,
      PostedOn: job.postedOnDisplay,
      PostedOnDate: job.postedOnDateDisplay,
      PostedOnTime: job.postedOnTimeDisplay,
      CTC: job.ctcDisplay,
      CtcAmount: job.ctcAmountDisplay,
      CtcPeriod: job.ctcPeriodDisplay,
      Company: company,
      Location: job.job_location || "",
      CreatedAt: job.createdAt,
      Experience: job.experienceDisplay,
      SalaryRange: job.salaryRangeDisplay,
      Description: stripHtmlDescription(
        job.idealCandidateSummary || job.job_description
      ),
      JobTypes: Array.isArray(job.job_type) ? job.job_type.join(", ") : "",
      CompanyLogo: job.profilePicture || "",
      MustHaveSkills: extractSkillsByPriority(job, "Very Important"),
      ImportantSkills: extractSkillsByPriority(job, "Important"),
      Status: job.status || "active",
      transferredTo: job.transferredTo,
      transferredBy: job.transferredBy,
    };
  });
}

import type { JobDetailData } from "@/types/dashboard";
import type { JdGradingItem, JobDetailsJdGrading } from "@/types/jd";

type JobDetailJdPriority = NonNullable<
  NonNullable<JobDetailData["jdGrading"]>["experience"]
>[number]["priority"];
const JD_PRIORITIES: readonly JobDetailJdPriority[] = [
  "Very Important",
  "Important",
  "Good to Have",
];
function mapGradingBucket(items?: JdGradingItem[] | null): Array<{
  question: string;
  importance: string;
  shortFormOfSkill?: string;
}> {
  if (!Array.isArray(items)) {
    return [];
  }
  return items.map((item) => ({
    question: item?.skill || "",
    importance: item?.priority || "",
    shortFormOfSkill: item?.shortFormOfSkill || "",
  }));
}
function toJobDetailJdPriority(value?: string): JobDetailJdPriority {
  if (value && (JD_PRIORITIES as readonly string[]).includes(value)) {
    return value as JobDetailJdPriority;
  }
  return "Good to Have";
}
function mapJdGradingItem(
  item: JdGradingItem
): NonNullable<NonNullable<JobDetailData["jdGrading"]>["experience"]>[number] {
  return {
    skill: item.skill ?? "",
    shortFormOfSkill: item.shortFormOfSkill,
    priority: toJobDetailJdPriority(item.priority),
    rating: item.rating,
  };
}
function mapJdGrading(
  grading: Exclude<JobDetailsJdGrading, null | undefined>
): NonNullable<JobDetailData["jdGrading"]> {
  return {
    experience: grading.experience?.map(mapJdGradingItem),
    education: grading.education?.map(mapJdGradingItem),
    technicalSkills: grading.technicalSkills?.map(mapJdGradingItem),
    softSkills: grading.softSkills?.map(mapJdGradingItem),
  };
}

export { mapGradingBucket, mapJdGrading };

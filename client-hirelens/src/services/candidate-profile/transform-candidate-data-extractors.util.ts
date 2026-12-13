import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type { SkillItem } from "@/types/candidate-profile";

type SkillCriteriaBucketKey = "exceeds" | "meets" | "notMeet";
type SkillPriorityBucketKey = "mustHave" | "important" | "goodToHave";

function createCriteriaBuckets(): Record<SkillCriteriaBucketKey, SkillItem[]> {
  return { exceeds: [], meets: [], notMeet: [] };
}

function getPriorityBucketKey(
  priority: string | undefined
): SkillPriorityBucketKey {
  if (priority === "Very Important" || priority === "Must Have") {
    return "mustHave";
  }
  if (priority === "Important") {
    return "important";
  }
  return "goodToHave";
}

function getCriteriaBucketKey(
  criteria: string | undefined
): SkillCriteriaBucketKey {
  if (criteria === "Exceeds") {
    return "exceeds";
  }
  if (criteria === "Meets") {
    return "meets";
  }
  return "notMeet";
}

export function collectSkillsByPriority(allSkills: SkillItem[]) {
  const buckets: Record<
    SkillPriorityBucketKey,
    Record<SkillCriteriaBucketKey, SkillItem[]>
  > = {
    mustHave: createCriteriaBuckets(),
    important: createCriteriaBuckets(),
    goodToHave: createCriteriaBuckets(),
  };

  for (const skill of allSkills) {
    const priorityKey = getPriorityBucketKey(skill.priority);
    const criteriaKey = getCriteriaBucketKey(skill.criteria);
    buckets[priorityKey][criteriaKey].push(skill);
  }

  return buckets;
}

export function collectAllSkills(
  cvGrading: CvGradingSnake | null | undefined
): SkillItem[] {
  const tag = (items: SkillItem[] | undefined, category: SkillItem["category"]) =>
    (items ?? []).map((item) => ({ ...item, category }));
  return [
    ...tag(cvGrading?.experience, "experience"),
    ...tag(
      cvGrading?.technicalSkills ?? cvGrading?.technical_skills,
      "technicalSkills"
    ),
    ...tag(cvGrading?.education, "education"),
    ...tag(cvGrading?.softSkills ?? cvGrading?.soft_skills, "softSkills"),
  ];
}

export type ApiData = import("@/types/candidate-profile").ApiResponse["data"];
type CvGrading = ApiData["cvGrading"];
export type CvGradingSnake = CvGrading & {
  profile_details?: CvGrading["profile_details"];
  profileDetails?: CvGrading["profile_details"];
  technical_skills?: SkillItem[];
  soft_skills?: SkillItem[];
};
export type ProfileDetails = (
  | CvGrading["profile_details"]
  | CvGradingSnake["profile_details"]
) &
  Partial<{
    technical_skill: string[];
    educationDegreeAndFieldName: string;
    eduction_degree_and_field_name: string;
    education_degree_and_field_name: string;
    college: string;
  }>;

export function getCvGrading(data: ApiData): CvGradingSnake | null | undefined {
  return data.cvGrading as CvGradingSnake | null | undefined;
}

export function getProfileDetails(
  cvGrading: CvGradingSnake | null | undefined
): ProfileDetails {
  return (cvGrading?.profileDetails ??
    cvGrading?.profile_details ??
    {}) as ProfileDetails;
}

/** Drop repeats that differ only by case or spacing, keeping the first spelling. */
export function uniqueSkills(skills: readonly (string | null | undefined)[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of skills) {
    const skill = (raw ?? "").trim();
    const key = skill.toLowerCase().replace(/\s+/g, " ");
    if (skill && !seen.has(key)) {
      seen.add(key);
      out.push(skill);
    }
  }
  return out;
}

export function getTopTechnicalSkills(
  profileDetails: ProfileDetails
): string[] {
  return uniqueSkills(profileDetails?.technical_skill ?? []).slice(0, 6);
}

export function getBasicDetails(data: ApiData) {
  return {
    name: data.firstName || "",
    stage: data.stage || HIRING_STAGES.SHORTLISTED,
    ranking: data.ranking || "0",
    yearsOfExperience: data.yearsOfExperience || 0,
    monthsOfExperience: data.monthsOfExperience || 0,
    userRecordingUrl: data.userRecordingUrl || "",
    aiScore: data.screeningScore || 0,
  };
}

export function getScreeningQuestions(data: ApiData) {
  return (
    data.screeningQuestions?.map((question) => ({
      question: question?.question || "",
      answer: question?.answer || "",
      type: question?.type,
      options: question?.options,
    })) || []
  );
}

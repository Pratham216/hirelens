import {
  resolveSignedUrl,
  signS3UrlsCached,
} from "@services/aws-s3/sign-s3-urls.util";
import { buildJobListingDisplayFields } from "../../utils/job-display.util";

interface OrganisationLean {
  organization_name?: string;
  profilePicture?: string;
  organizationProfiles?: Array<{
    profileId?: string;
    organization_name?: string;
    profilePicture?: string;
  }>;
}

const resolveOrganisationProfilePicture = (
  organisation: OrganisationLean | null,
  profileIndex: number,
  profileId?: string | null
): string | null => {
  const profile = profileId
    ? organisation?.organizationProfiles?.find(
        (item) => item.profileId === profileId
      )
    : organisation?.organizationProfiles?.[profileIndex];
  return profile?.profilePicture || organisation?.profilePicture || null;
};

function resolveProfileIndex(
  job: Record<string, unknown>,
  organisation: OrganisationLean | null,
  profileId?: string | null
) {
  if (profileId) {
    const byId =
      organisation?.organizationProfiles?.findIndex(
        (profile) => profile.profileId === profileId
      ) ?? -1;
    if (byId >= 0) {
      return byId;
    }
  }
  const savedName =
    typeof job.organizationProfileName === "string"
      ? job.organizationProfileName.trim()
      : "";
  const name = savedName.trim().toLowerCase();
  if (!name) {
    return -1;
  }
  const matches =
    organisation?.organizationProfiles
      ?.map((profile, index) => ({ profile, index }))
      .filter(
        ({ profile }) =>
          profile.organization_name?.trim().toLowerCase() === name
      ) ?? [];
  return matches.length === 1 ? matches[0].index : -1;
}


type CriteriaItem = { question: string; importance: string; shortFormOfSkill?: string };
type CriteriaCategory = "experience" | "education" | "technical" | "softskill";

const JD_GRADING_KEY: Record<CriteriaCategory, string> = {
  experience: "experience",
  education: "education",
  technical: "technicalSkills",
  softskill: "softSkills",
};

/**
 * Screening criteria for a job. Uses the saved criteriaQuestions; when a job
 * has none (older or imported jobs keep their requirements only in
 * jdGrading), rebuilds them from jdGrading so the preview is never empty.
 */
function resolveScreeningCriteria(
  jobDescription: Record<string, unknown>
): Record<CriteriaCategory, unknown[]> {
  const saved = (jobDescription.criteriaQuestions ?? {}) as Partial<
    Record<CriteriaCategory, unknown[]>
  >;
  const grading = (jobDescription.jdGrading ?? {}) as Record<
    string,
    Array<{ skill?: string; priority?: string; shortFormOfSkill?: string }> | undefined
  >;
  const categories: CriteriaCategory[] = ["experience", "education", "technical", "softskill"];
  const hasSaved = categories.some((c) => (saved[c]?.length ?? 0) > 0);
  const result = {} as Record<CriteriaCategory, unknown[]>;
  for (const category of categories) {
    if (hasSaved) {
      result[category] = saved[category] ?? [];
      continue;
    }
    result[category] = (grading[JD_GRADING_KEY[category]] ?? [])
      .filter((item) => item?.skill)
      .map(
        (item): CriteriaItem => ({
          question: String(item.skill),
          importance: String(item.priority ?? ""),
          shortFormOfSkill: item.shortFormOfSkill ?? undefined,
        })
      );
  }
  return result;
}

export const buildJobDetailSummary = async (
  jobDescription: Record<string, unknown>,
  organisation: OrganisationLean | null
): Promise<Record<string, unknown>> => {
  const profileId = jobDescription.organizationProfileId as
    | string
    | null
    | undefined;
  const profileIndex = resolveProfileIndex(
    jobDescription,
    organisation,
    profileId
  );
  const selectedProfile = organisation?.organizationProfiles?.[profileIndex];
  const rawProfilePicture = resolveOrganisationProfilePicture(
    organisation,
    profileIndex,
    profileId
  );
  const signedProfilePictures = await signS3UrlsCached([rawProfilePicture]);
  const profilePicture = rawProfilePicture
    ? (resolveSignedUrl(signedProfilePictures, rawProfilePicture) ?? null)
    : null;

  return {
    jobData: {
      ...jobDescription,
      profilePicture,
      organization_name: organisation?.organization_name || "",
      ...buildJobListingDisplayFields({
        min_salary_range: jobDescription.min_salary_range as
          | string
          | null
          | undefined,
        max_salary_range: jobDescription.max_salary_range as
          | string
          | null
          | undefined,
        salary_param: jobDescription.salary_param as string | null | undefined,
        should_salary_visible: jobDescription.should_salary_visible as
          | boolean
          | null
          | undefined,
        min_experience: jobDescription.min_experience as
          | string
          | null
          | undefined,
        max_experience: jobDescription.max_experience as
          | string
          | null
          | undefined,
        experience_param: jobDescription.experience_param as
          | string
          | null
          | undefined,
        createdAt: jobDescription.createdAt as string | undefined,
      }),
    },
    organizationProfileIndex: profileIndex,
    organizationProfileId: profileId ?? null,
    organizationProfileName:
      selectedProfile?.organization_name?.trim() ||
      (typeof jobDescription.organizationProfileName === "string"
        ? jobDescription.organizationProfileName.trim()
        : "") ||
      null,
    screeningCriteriaData: {
      ...resolveScreeningCriteria(jobDescription),
      idealCandidateSummary:
        (jobDescription.idealCandidateSummary as string) || "",
    },
    screeningData: {
      preDefined:
        (
          jobDescription.screeningQuestions as
            | { preDefined?: unknown[] }
            | undefined
        )?.preDefined || [],
      custom:
        (
          jobDescription.screeningQuestions as
            | { custom?: unknown[] }
            | undefined
        )?.custom || [],
      aiInterviewEnabled: false,
      skillWeightages: (
        jobDescription.screeningQuestions as
          | { skillWeightages?: Record<string, unknown> }
          | undefined
      )?.skillWeightages,
      languagePreference: (
        jobDescription.screeningQuestions as
          | { languagePreference?: string }
          | undefined
      )?.languagePreference,
      aiCustomQuestions:
        (
          jobDescription.screeningQuestions as
            | { aiCustomQuestions?: unknown[] }
            | undefined
        )?.aiCustomQuestions || [],
    },
  };
};

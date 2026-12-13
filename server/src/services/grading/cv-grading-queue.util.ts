import { saveDocument } from "@queries/cross-model/transactions.queries";
import type {
  JobAppDoc,
  ProcessApplicationInBatchOptions,
} from "../../types/controller-hirelens-onboarding-utils-cv-grading.types";
import { parseJsonRecord } from "../../utils/cv-grading-parse-body.util";
import { extractParserAboutName } from "../../utils/extract-parser-about-name.util";
import { resolveApplicationCandidateName } from "../../utils/resolve-application-candidate-name.util";
import { resolveApplicationContact } from "../../utils/resolve-application-contact.util";
import type { ExperienceSources } from "../../utils/resolve-experience-months.util";
import { resolveExperienceMonths } from "../../utils/resolve-experience-months.util";
import { collectLinkedinCandidates } from "../../utils/resolve-parsed-resume-fields.util";
import {
  firstLinkedinUrl,
  linkedinFromProfileDetails,
} from "../../utils/resolve-root-linkedin.util";
import { calculateScreeningScore } from "./cv-grading-marks.util";

type BatchGradingResponse =
  ProcessApplicationInBatchOptions["typedResponses"][number];

const collectBatchRatings = (response: BatchGradingResponse): unknown[] => {
  const { experience, technicalSkills, education, softSkills } = response;
  return [
    ...(experience ?? []),
    ...(technicalSkills ?? []),
    ...(education ?? []),
    ...(softSkills ?? []),
  ];
};

const applyBatchGradingScores = (
  options: ProcessApplicationInBatchOptions,
  response: BatchGradingResponse,
  screeningScore: number
): void => {
  const { application, index } = options;
  options.screeningScoreArray[index] = screeningScore;
  application.screeningScore = screeningScore;
  application.currentDesignation =
    response.profile_details?.current_designation ?? null;
  application.currentEmployer =
    response.profile_details?.current_employer ?? null;
  application.technicalSkill =
    options.technicalSkillArray[index].slice(0, 3) || [];
  application.cvGrading = { ...response };
  const contentItem = options.contentArray[index];
  if (typeof contentItem === "string") {
    application.resumeParsedData = parseJsonRecord(contentItem);
  } else {
    application.resumeParsedData = contentItem;
  }
};

const applyBatchIdentityFields = (
  application: JobAppDoc,
  response: BatchGradingResponse
): void => {
  const parsedForIdentity = application.resumeParsedData;
  if (!application.firstName) {
    const resolvedName = resolveApplicationCandidateName(
      extractParserAboutName(parsedForIdentity),
      response.profile_details?.name ?? null
    );
    if (resolvedName) {
      application.firstName = resolvedName;
    }
  }
  if (!application.phoneNumber) {
    const resolvedContact = resolveApplicationContact(
      parsedForIdentity,
      (response.profile_details?.contact as string | null | undefined) ?? null
    );
    if (resolvedContact) {
      application.phoneNumber = resolvedContact;
    }
  }
};

const applyBatchLinkedinField = (
  application: JobAppDoc,
  response: BatchGradingResponse
): void => {
  if (application.linkedin) {
    return;
  }
  const linkedin =
    firstLinkedinUrl(
      ...collectLinkedinCandidates(application.resumeParsedData)
    ) ||
    linkedinFromProfileDetails(
      response.profile_details as Record<string, unknown> | undefined
    );
  if (linkedin) {
    application.linkedin = linkedin;
  }
};

const applyBatchExperienceMonthsField = (application: JobAppDoc): void => {
  if (
    application.experienceMonths !== null &&
    application.experienceMonths !== undefined
  ) {
    return;
  }
  const months = resolveExperienceMonths({
    yearsOfExperience: (application as { yearsOfExperience?: unknown })
      .yearsOfExperience,
    monthsOfExperience: (application as { monthsOfExperience?: unknown })
      .monthsOfExperience,
    resumeParsedData:
      application.resumeParsedData as ExperienceSources["resumeParsedData"],
    screeningQuestions: application.screeningQuestions ?? undefined,
  });
  if (months !== null) {
    application.experienceMonths = months;
  }
};

const syncBatchDisplayName = (
  application: JobAppDoc,
  response: BatchGradingResponse
): void => {
  const resolvedDisplayName = response.profile_details?.name ?? null;
  const parsedResume = application.resumeParsedData as
    | { resume?: { About?: { Name?: string | null } } }
    | undefined;
  if (resolvedDisplayName && parsedResume?.resume?.About) {
    parsedResume.resume.About.Name = resolvedDisplayName;
  }
};

const persistBatchApplication = async (
  application: JobAppDoc
): Promise<void> => {
  await saveDocument(application);
};

export const processApplicationInBatch = async (
  options: ProcessApplicationInBatchOptions
): Promise<JobAppDoc> => {
  const { application, index } = options;
  const response = options.typedResponses[index];
  const allRatings = collectBatchRatings(response);

  const screeningScore = calculateScreeningScore(
    allRatings as Parameters<typeof calculateScreeningScore>[0],
    options.jobData.total_marks
  );
  applyBatchGradingScores(options, response, screeningScore);
  applyBatchIdentityFields(application, response);
  applyBatchLinkedinField(application, response);
  applyBatchExperienceMonthsField(application);
  syncBatchDisplayName(application, response);

  await persistBatchApplication(application);

  return application;
};

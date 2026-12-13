import { resolveExperienceMonths } from "@utils/resolve-experience-months.util";
import {
  collectLinkedinCandidates,
  toExperienceResumeData,
} from "@utils/resolve-parsed-resume-fields.util";
import { firstLinkedinUrl } from "@utils/resolve-root-linkedin.util";
import { normalizeEmailLower } from "../../utils/normalize-email-lower.util";
import { normalizeScreeningKey } from "../../utils/normalize-screening-key.util";
import {
  extractExtraQuestions,
  matchCustomQuestions,
  matchPredefinedQuestions,
  type ScreeningQuestion,
} from "../application-submission/match-screening-questions.util";
import { buildImportResumeParsedData } from "./import-resume-rebuild.service";

export function buildNewApplicationFromSource(params: {
  src: Record<string, unknown>;
  targetJobId: unknown;

  targetOrganisationId?: unknown;
  screeningQuestionsConfig: {
    preDefined?: string[];
    custom?: { question?: string }[];
  };
}): Record<string, unknown> {
  const { src, targetJobId, targetOrganisationId, screeningQuestionsConfig } =
    params;
  const email = typeof src.email === "string" ? src.email : null;

  const getOrNull = (value: unknown) => value || null;
  const getOrEmptyArray = (value: unknown) =>
    Array.isArray(value) ? value : [];
  const getNumberOrZero = (value: unknown) =>
    typeof value === "number" ? value : 0;
  const getNumberOrUndefined = (value: unknown) =>
    typeof value === "number" ? value : undefined;

  const sourceQuestions = (
    Array.isArray(src.screeningQuestions) ? src.screeningQuestions : []
  ) as ScreeningQuestion[];
  const targetPreDefined = screeningQuestionsConfig?.preDefined || [];
  const targetCustom = screeningQuestionsConfig?.custom || [];

  const matchedPreDefined = matchPredefinedQuestions(
    targetPreDefined,
    sourceQuestions
  );

  const matchedCustom = matchCustomQuestions(targetCustom, sourceQuestions);

  const matchedQuestions = [...matchedPreDefined, ...matchedCustom];

  const targetQuestionTexts = new Set(
    matchedQuestions.map((mq) => normalizeScreeningKey(mq.question))
  );

  const extraQuestions = extractExtraQuestions({
    sourceQuestions,
    targetQuestionTexts,
  });

  const finalQuestions = [...matchedQuestions, ...extraQuestions];

  return {
    jobId: targetJobId,
    organisationId: targetOrganisationId ?? null,
    candidateUserId: getOrNull(src.candidateUserId),

    isBulkUploadApplication: src.isBulkUploadApplication === true,
    isImported: true,
    sourcedFrom: getOrNull(src.sourcedFrom),
    firstName: getOrNull(src.firstName),
    middleName: getOrNull(src.middleName),
    lastName: getOrNull(src.lastName),
    email,

    emailLower: normalizeEmailLower(email) || undefined,
    phoneNumber: getOrNull(src.phoneNumber),

    linkedin:
      firstLinkedinUrl(
        src.linkedin,
        ...collectLinkedinCandidates(src.resumeParsedData)
      ) || null,

    experienceMonths:
      resolveExperienceMonths({
        yearsOfExperience: src.yearsOfExperience,
        monthsOfExperience: src.monthsOfExperience,
        resumeParsedData: toExperienceResumeData(src.resumeParsedData),
      }) ?? undefined,
    gender: src.gender ? src.gender : undefined,
    dateOfBirth: getOrNull(src.dateOfBirth),
    currentDesignation: getOrNull(src.currentDesignation),
    currentEmployer: getOrNull(src.currentEmployer),
    technicalSkill: getOrEmptyArray(src.technicalSkill),
    yearsOfExperience: getNumberOrUndefined(src.yearsOfExperience),
    monthsOfExperience: getNumberOrUndefined(src.monthsOfExperience),
    currentLocation: getOrNull(src.currentLocation),
    currentSalary: getOrNull(src.currentSalary),
    expectedSalary: getOrNull(src.expectedSalary),
    currentSalaryNumeric: getNumberOrZero(src.currentSalaryNumeric),
    expectedSalaryNumeric: getNumberOrZero(src.expectedSalaryNumeric),
    skills: getOrEmptyArray(src.skills),
    resume: getOrNull(src.resume),

    resumeParsedData: buildImportResumeParsedData(src),

    screeningQuestions: finalQuestions,
    cvGrading: undefined,
  };
}

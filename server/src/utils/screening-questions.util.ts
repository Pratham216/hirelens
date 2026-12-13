import {
  matchAnswersToQuestions,
  normalizeCandidateAnswers,
} from "./screening-questions-match.util";

const buildAllDefinedQuestions = (
  screeningQuestions: {
    preDefined?: unknown;
    custom?: Array<{ question?: string }>;
  } | null
): string[] => {
  const predefinedQuestions: string[] = [];

  if (Array.isArray(screeningQuestions?.preDefined)) {
    predefinedQuestions.push(...screeningQuestions.preDefined);
  } else if (
    screeningQuestions?.preDefined &&
    typeof screeningQuestions.preDefined === "object"
  ) {
    predefinedQuestions.push(
      ...Object.entries(screeningQuestions.preDefined)
        .filter(([_, enabled]) => !!enabled)
        .map(([question]) => question)
    );
  }

  const customQuestions = Array.isArray(screeningQuestions?.custom)
    ? screeningQuestions.custom
        .map((q: { question?: string }) => q?.question)
        .filter((q): q is string => Boolean(q))
    : [];

  return [...predefinedQuestions, ...customQuestions];
};

const matchSkillsInCategory = (
  cvCategory: Array<{ skill?: string; short_form_of_skill?: string }>,
  jdCategory: Array<{ skill?: string; shortFormOfSkill?: string }>
): void => {
  for (const item of cvCategory) {
    const matchingSkill = jdCategory.find(
      (skill) => skill.skill === item.skill
    );
    if (matchingSkill) {
      item.short_form_of_skill = matchingSkill.shortFormOfSkill;
    }
  }
};

export const populateShortFormSkills = (
  cvGrading: Record<string, unknown> | null,
  jdGrading: Record<string, unknown> | null
): void => {
  if (!(cvGrading && jdGrading)) {
    return;
  }
  for (const category in cvGrading) {
    if (!Object.hasOwn(cvGrading, category)) {
      continue;
    }
    const isCvArray = Array.isArray(cvGrading[category]);
    const isJdArray = Array.isArray(
      (jdGrading as Record<string, unknown[]>)[category]
    );
    if (!(isCvArray && isJdArray)) {
      continue;
    }
    const cvCategory = cvGrading[category] as Array<{
      skill?: string;
      short_form_of_skill?: string;
    }>;
    const jdCategory = (jdGrading as Record<string, unknown>)[
      category
    ] as Array<{
      skill?: string;
      shortFormOfSkill?: string;
    }>;
    matchSkillsInCategory(cvCategory, jdCategory);
  }
};

export interface JobScreeningConfig {
  screeningQuestions?: {
    preDefined?: string[];
    custom?: Array<{
      question?: string;
      type?: string;
      options?: string[];
    }>;
  } | null;
  aiInterviewEnabled?: boolean;
}

export interface AttachedScreeningQuestions {
  preDefined: string[];
  custom: Array<{
    question?: string;
    type?: string;
    options?: string[];
  }>;
  aiInterviewEnabled: boolean;
}

export const attachScreeningQuestions = (
  candidateProfile: Record<string, unknown>,
  jobDescription: JobScreeningConfig | null
): AttachedScreeningQuestions => {
  const screeningQuestions = {
    preDefined: jobDescription?.screeningQuestions?.preDefined || [],
    custom: jobDescription?.screeningQuestions?.custom || [],
    aiInterviewEnabled: false,
  };

  const candidateAnswers = normalizeCandidateAnswers(
    candidateProfile.screeningQuestions
  );
  const allDefinedQuestions = buildAllDefinedQuestions(screeningQuestions);
  candidateProfile.screeningQuestions = matchAnswersToQuestions(
    allDefinedQuestions,
    candidateAnswers,
    screeningQuestions.custom
  );

  return screeningQuestions;
};

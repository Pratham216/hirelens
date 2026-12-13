import type { JobDetailData } from "@/types/dashboard";

const EXPERIENCE_PREFIX_REGEX =
  /^The ideal candidate has |^Essential experience in |^Experience in /i;
const PROFICIENCY_PREFIX_REGEX = /^Proficiency in |^Strong proficiency in /i;
const EDUCATION_PREFIX_REGEX = /^A |^Bachelor's degree in /i;
const SOFT_SKILL_PREFIX_REGEX = /^Strong |^Essential /i;

type ResponsePoints = {
  FirstPoint: string;
  SecondPoint: string;
  ThirdPoint: string;
  summary: string;
} | null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function getQuestionText(item: unknown): string {
  if (typeof item === "string") {
    return item;
  }
  if (isRecord(item) && typeof item.question === "string") {
    return item.question;
  }
  return "";
}

function getNonEmptyQuestionTexts(items: unknown[]): string[] {
  return items.map(getQuestionText).filter((text) => text.trim() !== "");
}

function stripDuplicateAdditionalItems(
  mainItem: string,
  candidates: string[],
  comparePrefixLength: number
): string[] {
  const mainLower = mainItem.toLowerCase();
  return candidates.filter(
    (item) =>
      item &&
      !mainLower.includes(item.toLowerCase().slice(0, comparePrefixLength))
  );
}

function buildExperiencePoint(experienceItems: string[]): string {
  if (experienceItems.length === 0) {
    return "";
  }

  const mainExperience = experienceItems[0];
  const additionalExperience = stripDuplicateAdditionalItems(
    mainExperience,
    experienceItems.slice(1, 3),
    20
  )
    .map((item) => item.replace(EXPERIENCE_PREFIX_REGEX, ""))
    .join(". ");

  return `Experience: ${mainExperience}${additionalExperience ? `. ${additionalExperience}` : ""}.`;
}

function buildTechnicalPoint(technicalItems: string[]): string {
  if (technicalItems.length === 0) {
    return "";
  }

  const mainTechnical = technicalItems[0];
  const additionalTechnical = technicalItems
    .slice(1, 3)
    .map((item) => item.replace(PROFICIENCY_PREFIX_REGEX, ""))
    .join(", ");

  return `Technical Skills: ${mainTechnical}${additionalTechnical ? `. Expertise in ${additionalTechnical} is preferred` : ""}.`;
}

function buildEducationSoftSkillsPoint(
  educationItems: string[],
  softskillItems: string[]
): string {
  const educationText =
    educationItems.length > 0
      ? educationItems[0].replace(
          EDUCATION_PREFIX_REGEX,
          "A Bachelor's degree in "
        )
      : "";

  const softskillText =
    softskillItems.length > 0
      ? softskillItems
          .slice(0, 3)
          .map((item) => item.replace(SOFT_SKILL_PREFIX_REGEX, ""))
          .join(", ")
      : "";

  if (!(educationText || softskillText)) {
    return "";
  }

  const separator = educationText && softskillText ? ". " : "";
  const softskillPart = softskillText
    ? `Strong ${softskillText} skills are essential`
    : "";
  return `Education & Soft Skills: ${educationText}${separator}${softskillPart}.`;
}

export function buildResponsePointsFromCriteriaBuckets(
  screeningCriteriaData: JobDetailData["screeningCriteriaData"]
): ResponsePoints {
  const summary = screeningCriteriaData.idealCandidateSummary || "";
  const experienceItems = getNonEmptyQuestionTexts(
    screeningCriteriaData.experience || []
  );
  const technicalItems = getNonEmptyQuestionTexts(
    screeningCriteriaData.technical || []
  );
  const educationItems = getNonEmptyQuestionTexts(
    screeningCriteriaData.education || []
  );
  const softskillItems = getNonEmptyQuestionTexts(
    screeningCriteriaData.softskill || []
  );

  if (
    experienceItems.length === 0 &&
    technicalItems.length === 0 &&
    educationItems.length === 0 &&
    softskillItems.length === 0
  ) {
    return null;
  }

  const firstPoint = buildExperiencePoint(experienceItems);
  const secondPoint = buildTechnicalPoint(technicalItems);
  const thirdPoint = buildEducationSoftSkillsPoint(
    educationItems,
    softskillItems
  );

  if (!(firstPoint || secondPoint || thirdPoint)) {
    return null;
  }

  return {
    FirstPoint: firstPoint,
    SecondPoint: secondPoint,
    ThirdPoint: thirdPoint,
    summary,
  };
}

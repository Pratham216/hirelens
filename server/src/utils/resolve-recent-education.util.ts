import {
  getResumeRoot,
  pickMostRecent,
  type RecentExperienceEducationFallback,
  type ResumeEducationLike,
  type ResumeParsedLike,
} from "./resolve-recent-experience.util";

const formatEducationLine = (
  edu: ResumeEducationLike | null
): string | undefined => {
  if (!edu) {
    return undefined;
  }
  const degree = (edu.Degree || edu.Course || "").trim();
  const college = edu.College?.trim() ?? "";
  if (degree && college) {
    return `${degree} | ${college}`;
  }
  return degree || college || undefined;
};

const formatFallbackEducation = (
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  if (!fallback) {
    return undefined;
  }
  const degree = fallback.degree?.trim() ?? "";
  const college = fallback.college?.trim() ?? "";
  if (degree && college) {
    return `${degree} | ${college}`;
  }
  return degree || college || undefined;
};

export const resolveRecentEducationDisplay = (
  parsed: ResumeParsedLike | null | undefined,
  fallback?: RecentExperienceEducationFallback
): string | undefined => {
  const root = getResumeRoot(parsed);
  const fromParsed = formatEducationLine(pickMostRecent(root?.Education));
  if (fromParsed) {
    return fromParsed;
  }
  return formatFallbackEducation(fallback);
};

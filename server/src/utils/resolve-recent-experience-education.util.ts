import { resolveRecentEducationDisplay as resolveEducationInner } from "./resolve-recent-education.util";
import type {
  RecentExperienceEducationFallback,
  ResumeParsedLike,
} from "./resolve-recent-experience.util";
import { resolveRecentExperienceDisplay as resolveExperienceInner } from "./resolve-recent-experience.util";

export const resolveRecentExperienceDisplay = (
  parsed: ResumeParsedLike | null | undefined,
  fallback?: RecentExperienceEducationFallback
): string | undefined => resolveExperienceInner(parsed, fallback);

export const resolveRecentEducationDisplay = (
  parsed: ResumeParsedLike | null | undefined,
  fallback?: RecentExperienceEducationFallback
): string | undefined => resolveEducationInner(parsed, fallback);

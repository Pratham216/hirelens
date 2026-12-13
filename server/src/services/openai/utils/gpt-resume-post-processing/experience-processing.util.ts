import { classifyExperienceBucket } from "../../../../utils/classify-experience-bucket.util";
import type {
  EducationItem,
  ParsedResume,
  ProjectItem,
  WorkExperienceItem,
} from "./post-processor-types.util";
import {
  reorderEducation,
  reorderProject,
  reorderWorkExp,
} from "./section-reordering.util";
import {
  calculateItemDuration,
  calculateProjectDuration,
  calculateTimelineDuration,
  getDurationTotalMonths,
  normalizeEducationTimeline,
} from "./timeline-duration.util";
import { isValidUrl } from "./weblink-validation.util";

function processWorkExperience(
  arr: WorkExperienceItem[]
): WorkExperienceItem[] {
  if (!Array.isArray(arr)) {
    return [];
  }
  const result: WorkExperienceItem[] = [];
  for (const item of arr) {
    const duration = calculateItemDuration(item);
    result.push(reorderWorkExp(item, duration));
  }
  return result;
}

function processProjects(arr: ProjectItem[]): ProjectItem[] {
  if (!Array.isArray(arr)) {
    return [];
  }
  const result: ProjectItem[] = [];
  for (const item of arr) {
    let duration: string | null = null;
    if (item.Timeline) {
      duration = calculateProjectDuration(item.Timeline);
    }
    if (item.Url && !isValidUrl(item.Url)) {
      item.Url = null;
    }
    result.push(reorderProject(item, duration));
  }
  return result;
}

function processEducation(arr: EducationItem[]): EducationItem[] {
  if (!Array.isArray(arr)) {
    return [];
  }
  const result: EducationItem[] = [];
  for (const item of arr) {
    if (item.Timeline) {
      normalizeEducationTimeline(item.Timeline);
    }
    const duration = calculateItemDuration(item);
    result.push(reorderEducation(item, duration));
  }
  return result;
}

export function routeWorkAndInternships(result: ParsedResume): void {
  const rawWorkExp = result.resume.WorkExperience || [];
  const rawInternships = result.resume.Internships || [];
  const combinedExp = [...rawWorkExp, ...rawInternships];

  const sortedWorkExperience: WorkExperienceItem[] = [];
  const sortedInternships: WorkExperienceItem[] = [];

  for (const item of combinedExp) {
    const timelineMonths = item.Timeline?.Start
      ? getDurationTotalMonths(
          calculateTimelineDuration(item.Timeline.Start, item.Timeline.End)
        )
      : 0;
    const existingMonths = getDurationTotalMonths(item.Duration);
    const durationMonths = Math.max(timelineMonths, existingMonths);

    if (
      classifyExperienceBucket({
        Title: item.Title,
        Type: item.Type,
        durationMonths,
      }) === "internship"
    ) {
      sortedInternships.push(item);
    } else {
      sortedWorkExperience.push(item);
    }
  }

  result.resume.WorkExperience = sortedWorkExperience;
  result.resume.Internships = sortedInternships;
}

export function processExperienceLists(result: ParsedResume): void {
  result.resume.WorkExperience = processWorkExperience(
    result.resume.WorkExperience || []
  );
  result.resume.Internships = processWorkExperience(
    result.resume.Internships || []
  );
  result.resume.Projects = processProjects(result.resume.Projects || []);
  result.resume.Education = processEducation(result.resume.Education || []);
}

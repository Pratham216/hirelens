import type {
  EducationItem,
  ProjectItem,
  WorkExperienceItem,
} from "./post-processor-types.util";

export function reorderWorkExp(
  item: WorkExperienceItem,
  duration: { years: number; month: number }
): WorkExperienceItem {
  return {
    Timeline: item.Timeline,
    Title: item.Title,
    Company: item.Company,
    Location: item.Location,
    Skills: item.Skills,
    Type: item.Type,
    Description: item.Description,
    Duration: duration,
  };
}

export function reorderProject(
  item: ProjectItem,
  duration: string | null
): ProjectItem {
  return {
    Title: item.Title,
    Client: item.Client,
    Company: item.Company,
    Url: item.Url,
    Role: item.Role,
    Location: item.Location,
    Skills: item.Skills,
    Timeline: item.Timeline,
    Description: item.Description,
    Duration: duration,
  };
}

export function reorderEducation(
  item: EducationItem,
  duration: { years: number; month: number }
): EducationItem {
  return {
    College: item.College,
    Degree: item.Degree,
    Course: item.Course,
    Location: item.Location ?? null,
    Timeline: item.Timeline,
    CGPA: item.CGPA,
    Duration: duration,
  };
}

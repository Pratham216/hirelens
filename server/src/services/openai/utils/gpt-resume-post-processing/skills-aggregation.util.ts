import type { ParsedResume } from "./post-processor-types.util";

function collectSkillsList(skills: string[], set: Set<string>): void {
  for (const s of skills) {
    if (typeof s === "string" && s.trim()) {
      set.add(s.trim().toLowerCase());
    }
  }
}

export function aggregateCandidateSkills(result: ParsedResume): void {
  if (!result.resume.CandidateOverall) {
    result.resume.CandidateOverall = {
      Skills: [],
      LookingFor: null,
      Hobbies: [],
      SpokenLanguages: [],
      Extracurriculars: [],
      Awards: [],
      Achievements: [],
      Certificates: [],
    };
  }

  const overallSkills = new Set<string>();

  collectSkillsList(result.resume.CandidateOverall.Skills || [], overallSkills);

  const workExperience = result.resume.WorkExperience || [];
  for (const exp of workExperience) {
    collectSkillsList(exp.Skills || [], overallSkills);
  }

  const internships = result.resume.Internships || [];
  for (const internship of internships) {
    collectSkillsList(internship.Skills || [], overallSkills);
  }

  result.resume.CandidateOverall.Skills = Array.from(overallSkills);
}

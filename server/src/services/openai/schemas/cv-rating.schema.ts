import { z } from "zod";

export const CVRatingResponse = z.object({
  profile_details: z.object({
    name: z.string(),
    email: z.string(),
    contact: z.string(),
    dateOfBirth: z.string(),
    current_designation: z.string(),
    current_employer: z.string(),
    education_degree_and_field_name: z.string(),
    college: z.string(),
  }),
  experience: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      criteria: z.enum(["Exceeds", "Meets", "Partial", "Does Not Meet"]),
      detailed_evidence: z.string(),
    })
  ),
  technicalSkills: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      criteria: z.enum(["Exceeds", "Meets", "Partial", "Does Not Meet"]),
      detailed_evidence: z.string(),
    })
  ),
  education: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      criteria: z.enum(["Exceeds", "Meets", "Partial", "Does Not Meet"]),
      detailed_evidence: z.string(),
    })
  ),
  softSkills: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      criteria: z.enum(["Exceeds", "Meets", "Partial", "Does Not Meet"]),
      detailed_evidence: z.string(),
    })
  ),
});

export const CVSummaryResponse = z.object({
  summary: z.array(z.string()),
});

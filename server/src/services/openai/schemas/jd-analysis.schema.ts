import { z } from "zod";

export const JDAnalysisResponse = z.object({
  jobTitle: z.string(),
  companyName: z.string(),
  experience: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      shortFormOfSkill: z.string(),
    })
  ),
  technicalSkills: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      shortFormOfSkill: z.string(),
    })
  ),
  education: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      shortFormOfSkill: z.string(),
    })
  ),
  softSkills: z.array(
    z.object({
      skill: z.string(),
      priority: z.enum(["Very Important", "Important", "Good to Have"]),
      shortFormOfSkill: z.string(),
    })
  ),
  jobDescriptionHTML: z.string(),
  minExperience: z
    .string()
    .nullable()
    .describe(
      "Minimum years of experience required as a raw number string (e.g. '1', '2'). Return null if not specified."
    ),
  maxExperience: z
    .string()
    .nullable()
    .describe(
      "Maximum years of experience required as a raw number string (e.g. '5', '8'). Return null if not specified."
    ),
  experiencePeriod: z
    .enum(["Months", "Years"])
    .nullable()
    .describe(
      "Experience unit / period (either 'Months' or 'Years'). Defaults to 'Years' if not specified."
    ),
  minSalary: z
    .string()
    .nullable()
    .describe(
      "Minimum salary as a raw number string without currency symbols or commas (e.g. '10000'). Return null if not specified."
    ),
  maxSalary: z
    .string()
    .nullable()
    .describe(
      "Maximum salary as a raw number string without currency symbols or commas (e.g. '20000'). Return null if not specified."
    ),
  salaryPeriod: z
    .enum(["Per Month", "Per Year"])
    .nullable()
    .describe("Salary period. Return null if salary is not specified."),
  locations: z
    .array(z.string())
    .describe(
      "List of city or location names mentioned in the JD. E.g. ['Jaipur', 'Mumbai']. Return empty array if not found."
    ),
  jobTypes: z
    .array(
      z.enum([
        "Full Time",
        "Part Time",
        "Remote",
        "Internship",
        "Hybrid",
        "On-Site",
      ])
    )
    .describe(
      "List of job types or modes mentioned in the JD. Return empty array if not found."
    ),
});

export const JDSummaryResponse = z.object({
  FirstPoint: z.string(),
  SecondPoint: z.string(),
  ThirdPoint: z.string(),
  summary: z.string(),
});

export const JDRatingMarkPoints = {
  "Very Important": 10,
  Important: 7,
  "Good to Have": 4,
};

import { z } from "zod";
import {
  isSalaryRangeValid,
  SALARY_RANGE_MESSAGE,
} from "@/schemas/salary-range.refine";

const apiSkillItemSchema = z.object({
  skill: z.string(),
  priority: z.enum(["Very Important", "Important", "Good to Have"]),
  shortFormOfSkill: z.string().optional(),
});

const jdAnalysisDataSchema = z.object({
  aiResponse: z
    .object({
      response: z.object({
        experience: z.array(apiSkillItemSchema),
        education: z.array(apiSkillItemSchema),
        technicalSkills: z.array(apiSkillItemSchema),
        softSkills: z.array(apiSkillItemSchema),
        jobDescriptionHTML: z.string().optional(),
        jobTitle: z.string().optional(),
        minExperience: z.string().optional().nullable(),
        maxExperience: z.string().optional().nullable(),
        experiencePeriod: z.string().optional().nullable(),
        minSalary: z.string().optional().nullable(),
        maxSalary: z.string().optional().nullable(),
        salaryPeriod: z.string().optional().nullable(),
        locations: z.array(z.string()).optional(),
        jobTypes: z.array(z.string()).optional(),
      }),
    })
    .optional(),
  uploadJDUrl: z.string(),
});

export const jdFormSchema = z
  .object({
    jobTitle: z.string().min(1, "Job title is required."),
    minExperience: z.string().min(1, "Minimum experience is required."),
    maxExperience: z.string(),
    experience: z.string().min(1, "exp range is required here"),
    minSalary: z.string().min(1, "Minimum salary is required."),
    maxSalary: z.string(),
    salary: z.string().min(1, "salary range is required."),
    shouldSalaryVisible: z.boolean(),
    selectedTypes: z
      .array(z.string())
      .min(1, "Job type selection is required."),
    selectedLocations: z
      .array(z.string())
      .min(1, "At least one job location is required."),
    uploadedFile: z.instanceof(File).nullable(),
    content: jdAnalysisDataSchema.nullable().optional(),
    jdHtml: z.string(),
    jdUrl: z.string(),
  })
  .refine(
    (data) => {
      const htmlContent = data.jdHtml?.trim() || "";
      const hasMeaningfulContent =
        htmlContent.length > 0 &&
        htmlContent !== "<p></p>" &&
        htmlContent !== "<p><br></p>" &&
        htmlContent !== "<p><br/></p>" &&
        htmlContent.replace(/<[^>]*>/g, "").trim().length > 0;
      return hasMeaningfulContent;
    },
    {
      message: "Please upload Job Description",
      path: ["jdHtml"],
    }
  )
  .refine(
    (data) => {
      if (data.uploadedFile !== null) {
        return data.jdUrl && data.jdUrl.length > 0;
      }
      return true;
    },
    {
      message: "S3 URL is required when a file is uploaded.",
      path: ["jdUrl"],
    }
  )
  .superRefine((data, ctx) => {
    if (data.minExperience && data.maxExperience) {
      const minExp = Number.parseFloat(data.minExperience);
      const maxExp = Number.parseFloat(data.maxExperience);
      if (!(Number.isNaN(minExp) || Number.isNaN(maxExp)) && minExp >= maxExp) {
        const message =
          "Maximum experience must be greater than minimum experience.";
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message,
          path: ["minExperience"],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message,
          path: ["maxExperience"],
        });
      }
    }

    if (
      !isSalaryRangeValid({
        minSalary: data.minSalary,
        maxSalary: data.maxSalary,
      })
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: SALARY_RANGE_MESSAGE,
        path: ["minSalary"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: SALARY_RANGE_MESSAGE,
        path: ["maxSalary"],
      });
    }
  });

export type JDFormData = z.infer<typeof jdFormSchema>;

import { z } from "zod";
import {
  isSalaryRangeValid,
  SALARY_RANGE_MESSAGE,
} from "@/schemas/salary-range.refine";
import { convertCTCToNumber } from "@/utils/format/salary";

const experienceValueSchema = z.union([z.number(), z.literal("")]);
const ctcValueSchema = z.union([z.string(), z.number(), z.literal("")]);

const jobTypeSchema = z.enum([
  "Full-time",
  "Part-time",
  "Internship",
  "Onsite",
  "Hybrid",
  "Remote",
]);

export const EXPERIENCE_RANGE_MESSAGE =
  "Maximum experience must be greater than minimum experience.";

export const createJdFormSchema = z
  .object({
    title: z.string().refine((val) => val.trim().length > 0, {
      message: "Job title is required",
    }),
    experienceMin: experienceValueSchema.refine((val) => val !== "", {
      message: "Minimum experience is required.",
    }),
    experienceMax: experienceValueSchema,
    experienceUnit: z.enum(["Years", "Months"]),
    ctcMin: ctcValueSchema.refine((val) => val !== "", {
      message: "Minimum salary is required.",
    }),
    ctcMax: ctcValueSchema,
    ctcUnit: z.enum(["Per Year", "Per Month"]),
    salaryDisclosed: z.boolean(),
    location: z.array(z.string()).min(1, "At least one location is required"),
    jobType: z.array(jobTypeSchema).min(1, "At least one job type is required"),
    mustHaveSkills: z
      .array(z.string())
      .min(1, "At least one 'Must Have' skill is required"),
    importantSkills: z.array(z.string()),
    goodToHaveSkills: z.array(z.string()),
    companyDescription: z.string().refine((val) => val.trim().length > 0, {
      message: "Company description is required",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.experienceMax !== "" && data.experienceMax !== null) {
      const minExp = Number(data.experienceMin);
      const maxExp = Number(data.experienceMax);
      if (!(Number.isNaN(minExp) || Number.isNaN(maxExp)) && maxExp <= minExp) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: EXPERIENCE_RANGE_MESSAGE,
          path: ["experienceMin"],
        });
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: EXPERIENCE_RANGE_MESSAGE,
          path: ["experienceMax"],
        });
      }
    }

    const minSal = convertCTCToNumber(data.ctcMin);
    const maxSal = convertCTCToNumber(data.ctcMax);
    if (
      typeof minSal === "number" &&
      typeof maxSal === "number" &&
      !isSalaryRangeValid({
        minSalary: minSal,
        maxSalary: maxSal,
      })
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: SALARY_RANGE_MESSAGE,
        path: ["ctcMin"],
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: SALARY_RANGE_MESSAGE,
        path: ["ctcMax"],
      });
    }
  });


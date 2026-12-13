import { z } from "zod";

const rangeSchema = z
  .object({
    min: z.string(),
    max: z.string(),
  })
  .refine(
    (data) => {
      if (!(data.min && data.max)) {
        return true;
      }
      const minNum = Number(data.min);
      const maxNum = Number(data.max);
      return Number.isNaN(minNum) || Number.isNaN(maxNum) || minNum <= maxNum;
    },
    { message: "Minimum cannot exceed maximum" }
  );

export const sideDrawerFormSchema = z.object({
  location: z.array(z.string()),
  noticePeriod: z.array(z.string()),
  experience: rangeSchema,
  expectedSalary: rangeSchema,
  currentSalary: rangeSchema,
  collegeTier: z.array(z.string()),
  gender: z.array(z.string()),
  dateRange: z.object({ from: z.string(), to: z.string() }),
  customFilters: z.array(
    z.object({ question: z.string(), values: z.array(z.string()) })
  ),
  aiInterviewScore: z.object({
    min: z.string(),
    max: z.string(),
    pendingOnly: z.boolean(),
  }),
});

export type SideDrawerFormData = z.infer<typeof sideDrawerFormSchema>;

export const sideDrawerFormDefaults: SideDrawerFormData = {
  location: [],
  noticePeriod: [],
  experience: { min: "", max: "" },
  expectedSalary: { min: "", max: "" },
  currentSalary: { min: "", max: "" },
  collegeTier: [],
  gender: [],
  dateRange: { from: "", to: "" },
  customFilters: [],
  aiInterviewScore: {
    min: "",
    max: "",
    pendingOnly: false,
  },
};

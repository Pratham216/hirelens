import { z } from "zod";

export const taskStatusParamsSchema = z.object({
  processId: z.string().min(1),
});

export const taskStatusResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    queue: z.string(),
    jobId: z.string(),
    state: z.string(),
    progress: z.unknown().nullable(),
    result: z.unknown().nullable(),
    error: z.string().nullable(),
  }),
  statusCode: z.number(),
});

export type TaskStatusParams = z.infer<typeof taskStatusParamsSchema>;

export const applicationPipelineParamsSchema = z.object({
  applicationId: z.string().min(1),
});

export const applicationPipelineResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    applicationId: z.string(),
    stages: z.object({
      submitted: z.boolean(),
      parsed: z.boolean(),
      graded: z.boolean(),
      scenario: z.boolean(),
      linked: z.boolean(),
    }),
    scenarioId: z.string().nullable(),
    aiInterviewLink: z.string().nullable(),
    grading: z
      .object({
        state: z.string(),
        progress: z.unknown().optional(),
      })
      .nullable()
      .optional(),
    scenarioSlot: z
      .object({
        status: z.enum(["ready", "pending", "failed", "missing"]),
        requestKey: z.string(),
        scenarioId: z.string().nullable().optional(),
        error: z.string().nullable().optional(),
      })
      .nullable()
      .optional(),
  }),
  statusCode: z.number(),
});

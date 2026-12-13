import { z } from "zod";
import { canParseUrl } from "./can-parse-url.util.js";

const nonEmptyString = z.string().min(1);
const optionalString = z.string().optional();
const anyRecord = z.record(z.string(), z.unknown());

const parseableUrl = z.string().refine((value) => canParseUrl(value), {
  message: "Invalid fileUrl format",
});

export const onboardingJobIdParamsSchema = z
  .object({
    job_id: nonEmptyString,
  })
  .passthrough();

export const jobPostIdParamsSchema = z
  .object({
    job_id: nonEmptyString,
  })
  .passthrough();

export const candidateIdParamsSchema = z
  .object({
    candidateId: nonEmptyString,
  })
  .passthrough();

export const candidateFileParamsSchema = z
  .object({
    candidateId: nonEmptyString,
    fileId: nonEmptyString,
  })
  .passthrough();

export const resumeParsingTaskParamsSchema = z
  .object({
    taskId: nonEmptyString,
  })
  .passthrough();

export const postJdFieldsSchema = z
  .object({
    experience: z.array(z.unknown()),
    education: z.array(z.unknown()),
    technicalSkills: z.array(z.unknown()),
    softSkills: z.array(z.unknown()),
    JD: optionalString,
  })
  .passthrough();

export const getAiDataByJdSchema = z
  .object({
    jobDescription: z.string().min(1).optional(),
    fileUrl: z.string().min(1).optional(),
  })
  .passthrough()
  .refine((data) => !!(data.fileUrl || data.jobDescription), {
    message: "JD is required (provide fileUrl or jobDescription)",
  });

export const parseResumeSchema = z
  .object({
    fileUrl: parseableUrl,
  })
  .passthrough();

export const startAsyncResumeParsingSchema = z
  .object({
    fileUrl: parseableUrl,
    parserFlow: optionalString,
  })
  .passthrough();

export const uploadCvBodySchema = z
  .object({
    fileUrl: parseableUrl,
  })
  .passthrough();

export const postJobDataSchema = z
  .object({
    jdData: anyRecord,
    screeningCriteriaData: anyRecord,
    jdGrading: anyRecord.optional(),
    organizationProfileIndex: z.unknown().optional(),
    organizationProfileId: z.string().min(1).optional(),
  })
  .passthrough();

export const updateJobDataBodySchema = z
  .object({
    jdData: anyRecord.optional(),
    screeningCriteriaData: anyRecord.optional(),
    jdGrading: anyRecord.optional(),
    organizationProfileIndex: z.unknown().optional(),
    organizationProfileId: z.string().min(1).optional(),
    inputData: anyRecord.optional(),
    generatedJD: z.unknown().optional(),
    plainTextJD: z.string().optional(),
    processedCriteriaData: z.unknown().optional(),
    processedJDUploadData: z.unknown().optional(),
  })
  .passthrough()
  .refine(
    (body) =>
      body.jdData !== undefined ||
      body.screeningCriteriaData !== undefined ||
      body.jdGrading !== undefined ||
      body.inputData !== undefined ||
      body.generatedJD !== undefined ||
      body.plainTextJD !== undefined ||
      body.processedCriteriaData !== undefined ||
      body.processedJDUploadData !== undefined,
    { message: "Update body must include job fields or draft fields" }
  );

export const uploadCandidateFileSchema = z
  .object({
    fileName: nonEmptyString,
    fileUrl: nonEmptyString,
    contentType: nonEmptyString,
  })
  .passthrough();

export const cvGradingQuerySchema = z
  .object({
    isBulkUpload: optionalString,
    stage: optionalString,
    sourcedFrom: optionalString,
    gradingEngine: optionalString,
  })
  .passthrough();

export const cvGradingBodySchema = z
  .object({
    contentArray: z.array(z.record(z.string(), z.unknown())).optional(),
    fileUrl: z.array(z.string()).optional(),
  })
  .passthrough();

export const cancelGradingBodySchema = z
  .object({
    reset: z.unknown().optional(),
  })
  .passthrough();

const allowedUploadContentType = z
  .string()
  .refine(
    (value) =>
      [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
        "image/png",
        "image/jpeg",
        "image/webp",
      ].includes(value.trim().toLowerCase()),
    { message: "contentType is not allowed for upload" }
  );

export const presignedUrlSchema = z
  .object({
    fileName: z.string().min(1).max(255),
    contentType: allowedUploadContentType,
    fileSize: z.number().int().positive().optional(),
    maxFileSize: z.number().int().positive().optional(),
  })
  .refine(
    (body) => {
      const maxFileSizeBytes =
        typeof body.maxFileSize === "number" ? body.maxFileSize : 10_485_760;
      return (
        typeof body.fileSize !== "number" || body.fileSize <= maxFileSizeBytes
      );
    },
    { message: "File size exceeds maximum limit" }
  );

export const jobPostingResponseSchema = z.object({
  message: z.string(),
  data: z.string(),
});

export const candidateProfileResponseSchema = z.object({
  message: z.string(),
  data: z.record(z.string(), z.unknown()),
});

export const candidateFileResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.record(z.string(), z.unknown()),
});

export const cvAnalyzeResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  processId: z.string(),
  fileUrl: z.string(),
});

export const gradingAsyncResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    processId: z.string(),
  }),
});

export const cancelGradingResponseSchema = z.object({
  message: z.string(),
});

export const presignedUrlResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    uploadUrl: z.string(),
    fileKey: z.string(),
    publicUrl: z.string(),
  }),
});

export const parseResumeResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  processId: z.string(),
  fileUrl: z.string(),
});

export const resumeParsingAsyncResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  processId: z.string(),
});

export const parsingTaskResponseSchema = z.object({
  message: z.string(),
  statusCode: z.number(),
  data: z.object({
    processId: z.string(),
    status: z.unknown(),
    result: z.unknown().optional(),
    error: z.unknown().optional(),
    fileUrl: z.unknown().optional(),
    parserFlow: z.unknown().optional(),
    durationMs: z.unknown().optional(),
  }),
});

export type GetAiDataByJdBody = z.infer<typeof getAiDataByJdSchema>;
export type ParseResumeBody = z.infer<typeof parseResumeSchema>;
export type PresignedUrlResponse = z.infer<typeof presignedUrlResponseSchema>;

export interface SkillItem {
  question: string;
  importance: string;
  shortFormOfSkill: string;
}

export interface ScreeningCriteriaRequest {
  experience: SkillItem[];
  education: SkillItem[];
  technicalSkills: SkillItem[];
  softSkills: SkillItem[];
}

export interface JobPostingRequest {
  jdData: Record<string, unknown>;
  screeningCriteriaData: Record<string, unknown>;
  jdGrading: Record<string, unknown>;
  organizationProfileIndex?: number;
  organizationProfileId?: string;
  draftId?: string;
}

export interface JobPostingResponse {
  data: string;
}

import { z } from "zod";

const jsonRecordSchema = z.record(z.string(), z.unknown());

const gradingRequestBodySchema = z.object({
  contentArray: z.array(jsonRecordSchema),
  fileUrl: z.array(z.unknown()).optional().default([]),
});

export function parseJsonRecord(value: unknown): Record<string, unknown> {
  const parsed = jsonRecordSchema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  return {};
}

export function parseGradingRequestBody(body: {
  contentArray?: unknown;
  fileUrl?: unknown;
}): { contentArray: Record<string, unknown>[]; fileUrl: unknown[] } {
  const parsed = gradingRequestBodySchema.safeParse(body);
  if (parsed.success) {
    return {
      contentArray: parsed.data.contentArray,
      fileUrl: parsed.data.fileUrl,
    };
  }

  return { contentArray: [], fileUrl: [] };
}

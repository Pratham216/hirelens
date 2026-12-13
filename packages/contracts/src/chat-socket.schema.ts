import { z } from "zod";

const nonEmptyString = z.string().min(1);

const objectIdLike = nonEmptyString.regex(
  /^[a-zA-Z0-9_-]+$/,
  "must be a valid id"
);

export const joinJobPayloadSchema = z.union([
  objectIdLike,
  z.object({ jobId: objectIdLike }).passthrough(),
]);

export const joinTaskPayloadSchema = z.union([
  objectIdLike,
  z.object({ taskId: objectIdLike }).passthrough(),
]);

export const conversationIdPayloadSchema = z.union([
  objectIdLike,
  z.object({ conversationId: objectIdLike }).passthrough(),
]);

const chatAttachmentSchema = z
  .object({
    url: z.string().min(1),
    fileName: z.string().min(1),
    fileSize: z.number().positive(),
    mimeType: z.string().min(1),
  })
  .passthrough();

export const sendChatMessagePayloadSchema = z
  .object({
    conversationId: objectIdLike,
    content: z.string().optional(),
    attachment: chatAttachmentSchema.nullable().optional(),
  })
  .passthrough()
  .refine((data) => !!(data.content?.trim() || data.attachment), {
    message: "Message content or attachment is required",
  });

function extractId(
  parsed: string | Record<string, unknown>,
  key: string
): string | null {
  if (typeof parsed === "string") {
    return parsed;
  }
  const value = (parsed as Record<string, unknown>)[key];
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function extractJobId(
  parsed: z.infer<typeof joinJobPayloadSchema>
): string | null {
  return extractId(parsed as string | Record<string, unknown>, "jobId");
}

export function extractTaskId(
  parsed: z.infer<typeof joinTaskPayloadSchema>
): string | null {
  return extractId(parsed as string | Record<string, unknown>, "taskId");
}

export function extractConversationId(
  parsed: string | Record<string, unknown>
): string | null {
  if (typeof parsed === "string") {
    return parsed;
  }
  const value = parsed.conversationId;
  return typeof value === "string" && value.length > 0 ? value : null;
}

export function resolveConversationIdPayload(payload: unknown): string | null {
  const parsed = conversationIdPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    return null;
  }
  return extractConversationId(parsed.data as string | Record<string, unknown>);
}

import { z } from "zod";

const nonEmptyString = z.string().min(1);

export const conversationIdParamsSchema = z.object({
  id: nonEmptyString,
});

export const createConversationBodySchema = z
  .object({
    participantIds: z.array(nonEmptyString).min(1),
    type: z.enum(["direct", "group"]).optional(),
    title: z.string().nullable().optional(),
  })
  .passthrough();

export const sendMessageBodySchema = z
  .object({
    content: z.string().optional(),
    attachment: z
      .object({
        url: z.string().optional(),
        fileName: z.string().optional(),
        fileSize: z.number().optional(),
        mimeType: z.string().optional(),
      })
      .passthrough()
      .nullable()
      .optional(),
  })
  .passthrough()
  .refine((body) => Boolean(body.content?.trim() || body.attachment));

export const listMessagesQuerySchema = z
  .object({
    limit: z.coerce.number().optional(),
    before: z
      .string()
      .regex(/^[0-9a-fA-F]{24}$/, "Invalid before cursor")
      .optional(),
  })
  .passthrough();


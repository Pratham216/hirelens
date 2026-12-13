import { z } from "zod";

const chatAttachmentSchema = z
  .object({
    url: z.string().optional(),
    fileName: z.string().optional(),
    fileSize: z.number().optional(),
    mimeType: z.string().optional(),
  })

  .passthrough();

const chatLastMessageSchema = z.object({
  content: z.string(),
  senderId: z.string(),
  createdAt: z.unknown(),
  attachment: chatAttachmentSchema.nullable(),
});

export const chatConversationSchema = z.object({
  _id: z.string(),
  familyId: z.string(),
  type: z.enum(["direct", "group"]),
  title: z.string().nullable(),
  participants: z.array(z.string()),
  lastMessage: chatLastMessageSchema.nullable(),
  unreadCounts: z.record(z.string(), z.number()),
  isArchived: z.boolean(),
  createdAt: z.unknown(),
  updatedAt: z.unknown(),
});

export const chatMessageSchema = z.object({
  _id: z.string(),
  conversationId: z.string(),
  senderId: z.string(),
  content: z.string(),
  readBy: z.array(z.string()),
  deliveredBy: z.array(z.string()),
  attachment: chatAttachmentSchema.nullable(),
  deletedAt: z.unknown().optional(),
  createdAt: z.unknown(),
  updatedAt: z.unknown(),
});

export const deleteMessageResponseSchema = z.object({
  message: z.string(),
  data: chatMessageSchema,
});

export const coRecruiterRowSchema = z.object({
  _id: z.string(),
  email: z.string(),
  name: z.string(),
  role: z.string(),
});

export const coRecruitersResponseSchema = z.object({
  message: z.string(),
  data: z.array(coRecruiterRowSchema),
});

export const conversationsListResponseSchema = z.object({
  message: z.string(),
  data: z.array(chatConversationSchema),
});

export const conversationReadyResponseSchema = z.object({
  message: z.string(),
  data: chatConversationSchema,
});

export const deleteConversationResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    _id: z.string(),
  }),
});

export const messagesListResponseSchema = z.object({
  message: z.string(),
  data: z.array(chatMessageSchema),
  pagination: z.object({
    limit: z.number(),
    count: z.number(),
    before: z.string().nullable(),
    hasMore: z.boolean(),
    nextCursor: z.string().nullable(),
  }),
  statusCode: z.number(),
});

export const sendMessageResponseSchema = z.object({
  message: z.string(),
  data: chatMessageSchema,
});

export const markMessagesReadResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    messagesMarkedRead: z.number(),
  }),
});

export type ChatConversationRow = z.infer<typeof chatConversationSchema>;
export type ChatMessageRow = z.infer<typeof chatMessageSchema>;
export type CoRecruiterRow = z.infer<typeof coRecruiterRowSchema>;
export type CoRecruitersResponse = z.infer<typeof coRecruitersResponseSchema>;
export type ConversationsListResponse = z.infer<
  typeof conversationsListResponseSchema
>;
export type ConversationReadyResponse = z.infer<
  typeof conversationReadyResponseSchema
>;
export type MessagesListResponse = z.infer<typeof messagesListResponseSchema>;

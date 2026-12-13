import { z } from "zod";

export const favoritesResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    favorites: z.array(z.string()),
  }),
});

export const toggleFavoriteResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    added: z.boolean(),
    idOrEmail: z.string(),
  }),
});

export const notificationsUnreadCountResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    count: z.number(),
  }),
});

export const notificationRecordSchema = z.record(z.string(), z.unknown());

export const notificationsListResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.array(notificationRecordSchema),
});

export const markNotificationsReadResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    modifiedCount: z.number(),
  }),
});

export const clearNotificationsResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    deletedCount: z.number(),
  }),
});

export const flagCandidateResponseSchema = z.object({
  message: z.string(),
  data: z.object({
    candidateId: z.string(),
    flaggedBy: z.string(),
  }),
});

export const saveCandidateCommentResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    commentId: z.string(),
    candidateId: z.string(),
    comment: z.string(),
    timestamp: z.union([z.string(), z.number()]),
    authorType: z.enum(["recruiter", "interviewer"]),
  }),
});

export const updateCandidateCommentResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    commentId: z.string(),
    candidateId: z.string(),
    comment: z.string(),
    timestamp: z.union([z.string(), z.number()]).optional(),
  }),
});

export const deleteCandidateCommentResponseSchema = z.object({
  statusCode: z.number(),
  message: z.string(),
  data: z.object({
    commentId: z.string(),
    candidateId: z.string(),
  }),
});

export type NotificationsUnreadCountResponse = z.infer<
  typeof notificationsUnreadCountResponseSchema
>;
export type NotificationsListResponse = z.infer<
  typeof notificationsListResponseSchema
>;

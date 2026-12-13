import { z } from "zod";

export const LOGIN_ACTIVITY_EVENT_TYPES = [
  "sign_in",
  "sign_out",
  "otp_sent",
  "session_conflict",
  "session_replaced",
] as const;

export const LOGIN_ACTIVITY_PAGE_SIZES = [25, 50, 100] as const;

export const loginActivityEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  email: z.string().trim().max(200).optional(),
  type: z.enum(LOGIN_ACTIVITY_EVENT_TYPES).optional(),
});

export const loginActivityEventSchema = z.object({
  id: z.string(),
  userId: z.string(),
  email: z.string(),
  type: z.enum(LOGIN_ACTIVITY_EVENT_TYPES),
  method: z.string().nullable(),
  ip: z.string(),
  userAgent: z.string(),
  deviceId: z.string(),
  createdAt: z.string(),
});

export const loginActivityEventsResponseSchema = z.object({
  statusCode: z.number(),
  data: z.object({
    events: z.array(loginActivityEventSchema),
    page: z.number(),
    limit: z.number(),
    total: z.number(),
    totalPages: z.number(),
  }),
});

export const loginActivityUserStatsSchema = z.object({
  userId: z.string(),
  email: z.string(),
  signIns: z.number(),
  signOuts: z.number(),
  otpsSent: z.number(),
  devicesToday: z.number(),
  lastSignInAt: z.string().nullable(),
  lastSignInIp: z.string().nullable(),
  lastFlaggedDay: z.string().nullable(),
});

export const loginActivityStatsResponseSchema = z.object({
  statusCode: z.number(),
  data: z.object({
    users: z.array(loginActivityUserStatsSchema),
    dailySignInFlagThreshold: z.number(),
  }),
});

export type LoginActivityEventType =
  (typeof LOGIN_ACTIVITY_EVENT_TYPES)[number];
export type LoginActivityEventsQuery = z.infer<
  typeof loginActivityEventsQuerySchema
>;
export type LoginActivityEventsPage = z.infer<
  typeof loginActivityEventsResponseSchema
>["data"];
export type LoginActivityUserStats = z.infer<
  typeof loginActivityUserStatsSchema
>;
export type LoginActivityStats = z.infer<
  typeof loginActivityStatsResponseSchema
>["data"];

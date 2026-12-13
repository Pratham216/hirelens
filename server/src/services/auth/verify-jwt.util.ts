import jwt from "jsonwebtoken";
import { z } from "zod";

export function verifyJwt<T>(
  token: string,
  secret: string | undefined,
  schema: z.ZodType<T>
): T {
  return schema.parse(jwt.verify(token, secret as string));
}

const idPayloadFields = {
  _id: z.string().min(1),
} as const;

export const accessTokenPayloadSchema = z
  .object({
    ...idPayloadFields,
    email_id: z.string().optional(),
    email: z.string().optional(),
    session_id: z.string().nullable().optional(),
    type: z.undefined().optional(),
  })
  .passthrough();

export const refreshTokenPayloadSchema = z
  .object({
    ...idPayloadFields,
    session_id: z.string().nullable().optional(),
  })
  .passthrough();

export const PENDING_SESSION_TOKEN_TYPE = "pending_session";

export const pendingSessionTokenPayloadSchema = z
  .object({
    ...idPayloadFields,
    type: z.literal(PENDING_SESSION_TOKEN_TYPE),
    otp_required: z.boolean().optional(),
    reason: z.string().optional(),
    device_id: z.string().optional(),
  })
  .passthrough();

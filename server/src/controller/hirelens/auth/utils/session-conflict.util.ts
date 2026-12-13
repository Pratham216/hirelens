import { activeSessionConflictSchema } from "@hirelens/contracts/rest-auth";
import { generatePendingSessionToken } from "@services/auth/session-tokens.service";
import type { SignInGate } from "@services/auth/sign-in-gate.service";
import type { Response } from "express";
import { StatusCodes } from "../../../../constants/status-codes";
import { respondWith } from "../../../../utils/respond-with.util";

const ACTIVE_SESSION_GATE: SignInGate = {
  otpRequired: false,
  reason: "active_session",
  deviceId: "",
};

export function sendActiveSessionConflict(
  res: Response,
  userId: string,
  gate: SignInGate = ACTIVE_SESSION_GATE
): void {
  const pending_session_token = generatePendingSessionToken(userId, gate);
  respondWith(
    res,
    activeSessionConflictSchema,
    {
      code: "ACTIVE_SESSION_EXISTS",
      message: "This account is already signed in on another device.",
      data: {
        pending_session_token,
        otp_required: gate.otpRequired,
        reason: gate.reason,
      },
    },
    StatusCodes.CONFLICT
  );
}

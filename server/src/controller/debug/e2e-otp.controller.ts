import { readE2eOtp } from "@services/debug/e2e-otp.service";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { sendSuccess } from "../../utils/api-response.util";

export const e2eOtp = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const email = String(req.query.email ?? "");
    const code = String(req.query.code ?? "");
    const result = await readE2eOtp(email, code);
    if (!result) {
      sendSuccess(res, {
        message: "Not found",
        statusCode: StatusCodes.NOT_FOUND,
      });
      return;
    }
    sendSuccess(res, { message: "OTP retrieved", data: result });
  }
);

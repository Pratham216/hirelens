import { changeUserPassword } from "@services/auth/password-account.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { sendSuccess } from "../../../utils/api-response.util";

export const changePassword = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { oldPassword, password, cPassword } = req.body;
    const userId = String(authedUser(res)._id);

    const result = await changeUserPassword({
      userId,
      oldPassword,
      password,
      cPassword,
    });
    if ("failure" in result) {
      sendSuccess(res, {
        message: result.failure.message,
        statusCode: result.failure.status,
      });
      return;
    }

    sendSuccess(res, { message: "Password Changed successfully" });
  }
);

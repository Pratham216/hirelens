import { sendContactSalesEmail } from "@services/auth/contact-sales.service";
import type { Request, Response } from "express";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { sendSuccess } from "../../../utils/api-response.util";

export const contactSalesEmail = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    await sendContactSalesEmail(userId);

    sendSuccess(res, { message: "Contact sales email sent successfully" });
  }
);

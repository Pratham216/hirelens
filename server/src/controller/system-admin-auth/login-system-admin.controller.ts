import { systemAdminLoginResponseSchema } from "@hirelens/contracts/rest-misc";
import { systemAdminLoginBodySchema } from "@hirelens/contracts/rest-system-admin";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import {
  findActiveSystemAdminForLogin,
  mintSystemAdminToken,
  recordSystemAdminLogin,
  verifySystemAdminPassword,
} from "../../services/misc-vendor/system-admin-login.service";
import { sendSuccess } from "../../utils/api-response.util";
import { respondWith } from "../../utils/respond-with.util";

export const loginSystemAdmin = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email, password } = systemAdminLoginBodySchema.parse(req.body);

    const admin = await findActiveSystemAdminForLogin(email).orFail();

    const passwordOk = await verifySystemAdminPassword(
      password,
      admin.passwordHash
    );
    if (!passwordOk) {
      sendSuccess(res, {
        message: "Invalid credentials",
        statusCode: StatusCodes.UNAUTHORIZED,
      });
      return;
    }

    const token = mintSystemAdminToken({
      adminId: admin._id.toString(),
      email: admin.email,
    });

    await recordSystemAdminLogin(admin);

    respondWith(res, systemAdminLoginResponseSchema, {
      message: "System admin logged in successfully",
      statusCode: StatusCodes.OK,
      data: {
        access_token: token,
      },
    });
  }
);

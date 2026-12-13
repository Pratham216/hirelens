import { sourcingOptionBodySchema } from "@hirelens/contracts/rest-dashboard";
import {
  deleteSourcingOptionResponseSchema,
  sourcingOptionResponseSchema,
  sourcingOptionsResponseSchema,
} from "@hirelens/contracts/rest-sourcing";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import { cascadeSourcingOptionRename } from "../../../services/sourcing/cascade-sourcing-rename.service";
import {
  createSourcingOptionForUser,
  getSourcingOptionsForUser,
  removeSourcingOptionForUserFlow,
  renameSourcingOptionForUserFlow,
} from "../../../services/sourcing/sourcing-options.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const getCustomSourcingOptions = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);

    const options = await getSourcingOptionsForUser(userId);

    respondWith(res, sourcingOptionsResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Custom sourcing options fetched successfully",
      data: options,
    });
  }
);

export const createCustomSourcingOption = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const body = sourcingOptionBodySchema.parse(req.body);

    const row = await createSourcingOptionForUser(userId, body?.name);

    respondWith(
      res,
      sourcingOptionResponseSchema,
      {
        statusCode: StatusCodes.CREATED,
        message: "Custom sourcing option created successfully",
        data: row,
      },
      StatusCodes.CREATED
    );
  }
);

export const updateCustomSourcingOption = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const body = sourcingOptionBodySchema.parse(req.body);
    const id = firstParam(req.params.id) ?? "";

    const row = await renameSourcingOptionForUserFlow(userId, id, body?.name);

    await cascadeSourcingOptionRename({
      userId,
      oldName: id,
      newName: row.name,
    });

    respondWith(res, sourcingOptionResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Custom sourcing option updated successfully",
      data: row,
    });
  }
);

export const deleteCustomSourcingOption = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = String(authedUser(res)._id);
    const id = firstParam(req.params.id) ?? "";

    const result = await removeSourcingOptionForUserFlow(userId, id);

    respondWith(res, deleteSourcingOptionResponseSchema, {
      statusCode: StatusCodes.OK,
      message: "Custom sourcing option deleted successfully",
      data: result,
    });
  }
);

import {
  transferCandidatesBodySchema,
  transferCandidatesResponseSchema,
  transferEligibleUsersResponseSchema,
} from "@hirelens/contracts/rest-dashboard";
import type { Request, Response } from "express";
import { StatusCodes } from "../../../constants/status-codes";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { authedUser } from "../../../middleware/auth.middleware";
import {
  assertTransferJobIdValid,
  getTransferEligibleUsersFlow,
  runTransferFlow,
} from "../../../services/job-transfer/transfer-flow.service";
import { firstParam } from "../../../utils/first-param.util";
import { respondWith } from "../../../utils/respond-with.util";

export const getTransferEligibleUsers = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const users = await getTransferEligibleUsersFlow(
      String(authedUser(res)._id)
    );

    respondWith(
      res,
      transferEligibleUsersResponseSchema,
      {
        statusCode: StatusCodes.OK,
        message: "Transfer eligible users fetched successfully",
        data: users,
      },
      StatusCodes.OK
    );
  }
);

export const transferCandidates = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const actor = authedUser(res);
    const loggedInEmail = actor.email || "";

    const job_id = firstParam(req.params.job_id) ?? "";
    const { targets } = transferCandidatesBodySchema.parse(req.body);

    await assertTransferJobIdValid(
      job_id && Array.isArray(targets) && targets.length > 0
        ? job_id
        : undefined
    );

    const actorUserId = String(actor._id);
    const result = await runTransferFlow({
      jobId: job_id,
      targets,
      loggedInEmail,
      actorUserId,
      actorName: actor.name,
    });

    respondWith(
      res,
      transferCandidatesResponseSchema,
      {
        statusCode: StatusCodes.OK,
        message: "Candidates transferred successfully",
        data: {
          jobId: result.jobId,
          transferDetails: result.transferDetails,
        },
      },
      StatusCodes.OK
    );
  }
);

import {
  type CronJobLogsQuery,
  cronJobLogsQuerySchema,
  patchCronJobSchema,
} from "@hirelens/contracts/rest-cron";
import {
  cronJobLogsResponseSchema,
  cronJobResponseSchema,
  cronJobsListResponseSchema,
  triggerCronJobResponseSchema,
} from "@hirelens/contracts/rest-cron-responses";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import {
  ensureDefaultCronJobs,
  updateCronJobById,
} from "../../services/cron/cron-manager.service";
import {
  listCronJobLogs,
  listCronJobs,
} from "../../services/cron/cron-read.service";
import { triggerCronJobInBackground } from "../../services/cron/cron-trigger.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

export const getCronJobs = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    await ensureDefaultCronJobs();
    const jobs = await listCronJobs();
    respondWith(res, cronJobsListResponseSchema, {
      statusCode: StatusCodes.OK,
      data: jobs,
    });
  }
);

export const patchCronJob = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { schedule, status, description } = patchCronJobSchema.parse(
      req.body
    );

    const cronId = firstParam(req.params.id) ?? "";
    const updated = await updateCronJobById(cronId, {
      schedule,
      status,
      description,
    });

    respondWith(res, cronJobResponseSchema, {
      statusCode: StatusCodes.OK,
      data: updated,
    });
  }
);

export const getCronJobLogs = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const parsedQuery = cronJobLogsQuerySchema.safeParse(req.query);
    const query: CronJobLogsQuery =
      parsedQuery.success === true ? parsedQuery.data : {};

    const logs = await listCronJobLogs(id as string, query.limit);

    respondWith(res, cronJobLogsResponseSchema, {
      statusCode: StatusCodes.OK,
      data: logs,
    });
  }
);

export const triggerCronJob = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    await triggerCronJobInBackground(id as string);

    respondWith(
      res,
      triggerCronJobResponseSchema,
      {
        statusCode: StatusCodes.ACCEPTED,
        message: "Cron job triggered — running in background",
      },
      StatusCodes.ACCEPTED
    );
  }
);

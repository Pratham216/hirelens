import {
  jobIdParamsSchema,
  orgAdminListResponseSchema,
  orgAdminResponseSchema,
  orgIdParamsSchema,
  userCreateBodySchema,
  userDeactivateBodySchema,
  userIdParamsSchema,
  userMoveBodySchema,
  userRoleBodySchema,
  userSearchQuerySchema,
} from "@hirelens/contracts/rest-org-admin";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import {
  getJobRecord as getJobRecordData,
  getUserRecord as getUserRecordData,
} from "../../services/org-admin/org-admin-inspect.service";
import {
  createOrgUser,
  detachClientUser,
  moveUserToOrg,
  resetClientPassword as resetClientPasswordService,
  setUserActive,
  setUserRole,
} from "../../services/org-admin/org-admin-members.service";
import { previewUserMove } from "../../services/org-admin/org-admin-move-preview.service";
import { listOrganisationUsers } from "../../services/org-admin/org-admin-read.service";
import { searchAdminUsers } from "../../services/org-admin/org-admin-search.service";
import { firstParam } from "../../utils/first-param.util";
import { respondWith } from "../../utils/respond-with.util";

export const listOrgUsers = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const params = orgIdParamsSchema.parse(req.params);
    const includeClients = req.query.includeClients === "true";
    const data = await listOrganisationUsers(params.id, includeClients);
    respondWith(res, orgAdminListResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const previewMove = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = userMoveBodySchema.parse(req.body);
    const data = await previewUserMove(
      body.userId,
      body.targetOrganisationId,
      body.moveJobs ?? true
    );
    if (!data) {
      respondWith(
        res,
        orgAdminResponseSchema,
        { statusCode: StatusCodes.NOT_FOUND, data: {} },
        StatusCodes.NOT_FOUND
      );
      return;
    }
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const applyMove = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = userMoveBodySchema.parse(req.body);
    const preview = await previewUserMove(
      body.userId,
      body.targetOrganisationId,
      body.moveJobs ?? true
    );
    if (!preview) {
      respondWith(
        res,
        orgAdminResponseSchema,
        { statusCode: StatusCodes.NOT_FOUND, data: {} },
        StatusCodes.NOT_FOUND
      );
      return;
    }
    const data = await moveUserToOrg(
      body.userId,
      body.targetOrganisationId,
      body.moveJobs ?? true
    );
    if (data && !data.moved) {
      respondWith(
        res,
        orgAdminResponseSchema,
        { statusCode: StatusCodes.CONFLICT, data },
        StatusCodes.CONFLICT
      );
      return;
    }
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data: {
        ...(data ?? {}),
        jobs: preview.jobs,
      },
    });
  }
);

export const changeUserRole = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = firstParam(req.params.user_id) ?? "";
    const body = userRoleBodySchema.parse(req.body);
    const data = await setUserRole(userId, body.role);
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const createUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = userCreateBodySchema.parse(req.body);
    const data = await createOrgUser({
      email: body.email,
      password: body.password,
      firstName: body.firstName,
      lastName: body.lastName,
      organisationId: body.organisationId,
      role: body.role,
    });
    if (!data) {
      respondWith(
        res,
        orgAdminResponseSchema,
        { statusCode: StatusCodes.NOT_FOUND, data: {} },
        StatusCodes.NOT_FOUND
      );
      return;
    }
    respondWith(res, orgAdminResponseSchema, {
      statusCode: data.created ? StatusCodes.CREATED : StatusCodes.OK,
      data,
    });
  }
);

export const setActive = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = firstParam(req.params.user_id) ?? "";
    const body = userDeactivateBodySchema.parse(req.body);
    const data = await setUserActive(userId, body.isActive);
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const detachClient = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = firstParam(req.params.user_id) ?? "";
    const data = await detachClientUser(userId);
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const resetClientPassword = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userId = firstParam(req.params.user_id) ?? "";
    const data = await resetClientPasswordService(userId);
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const searchUsers = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const query = userSearchQuerySchema.parse(req.query);
    const data = await searchAdminUsers(query.q, query.limit ?? 50);
    respondWith(res, orgAdminListResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const getUserRecord = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const params = userIdParamsSchema.parse(req.params);
    const data = await getUserRecordData(params.user_id);
    if (!data) {
      respondWith(
        res,
        orgAdminResponseSchema,
        { statusCode: StatusCodes.NOT_FOUND, data: {} },
        StatusCodes.NOT_FOUND
      );
      return;
    }
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const getJobRecord = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const params = jobIdParamsSchema.parse(req.params);
    const data = await getJobRecordData(params.job_id);
    if (!data) {
      respondWith(
        res,
        orgAdminResponseSchema,
        { statusCode: StatusCodes.NOT_FOUND, data: {} },
        StatusCodes.NOT_FOUND
      );
      return;
    }
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

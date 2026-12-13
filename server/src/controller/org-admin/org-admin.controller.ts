import {
  companyAssignmentSchema,
  orgAdminListResponseSchema,
  orgAdminResponseSchema,
  orgCreateBodySchema,
  orgIdParamsSchema,
  orgJobsQuerySchema,
  orgListQuerySchema,
  orgUpdateBodySchema,
} from "@hirelens/contracts/rest-org-admin";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { getOrgDriftReport } from "../../services/org-admin/org-admin-inspect.service";
import {
  getOrganisationDetail,
  listOrganisationClientsWithAccess,
  listOrganisationJobs,
  listOrganisations,
} from "../../services/org-admin/org-admin-read.service";
import {
  assignCompany,
  createOrganisation,
  deleteOrganisation,
  updateOrganisation,
} from "../../services/org-admin/org-admin-write.service";
import { respondWith } from "../../utils/respond-with.util";

export const assignOrgCompany = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = orgIdParamsSchema.parse(req.params);
    const result = await assignCompany(
      id,
      companyAssignmentSchema.parse(req.body)
    );
    const status = result.updated ? StatusCodes.OK : StatusCodes.CONFLICT;
    respondWith(
      res,
      orgAdminResponseSchema,
      { statusCode: status, data: result },
      status
    );
  }
);

export const listOrgClientsWithAccess = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = orgIdParamsSchema.parse(req.params);
    const data = await listOrganisationClientsWithAccess(id);
    respondWith(res, orgAdminListResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const listOrgs = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const query = orgListQuerySchema.parse(req.query);
    const data = await listOrganisations(query.search, query.limit ?? 100);
    respondWith(res, orgAdminListResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const getOrg = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const params = orgIdParamsSchema.parse(req.params);
    const data = await getOrganisationDetail(params.id);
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
      data: data as Record<string, unknown>,
    });
  }
);

export const createOrg = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const body = orgCreateBodySchema.parse(req.body);
    const data = await createOrganisation(body.organization_name, body.website);
    respondWith(res, orgAdminResponseSchema, {
      statusCode: data.created ? StatusCodes.CREATED : StatusCodes.OK,
      data,
    });
  }
);

export const patchOrg = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const params = orgIdParamsSchema.parse(req.params);
    const body = orgUpdateBodySchema.parse(req.body);
    const data = await updateOrganisation(
      params.id,
      body as Record<string, unknown>
    );
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data: (data ?? {}) as Record<string, unknown>,
    });
  }
);

export const removeOrg = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const params = orgIdParamsSchema.parse(req.params);
    const data = await deleteOrganisation(params.id);
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const listOrgJobs = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const params = orgIdParamsSchema.parse(req.params);
    const query = orgJobsQuerySchema.parse(req.query);
    const data = await listOrganisationJobs(
      params.id,
      query.limit,
      query.offset
    );
    respondWith(res, orgAdminListResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

export const driftReport = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    const data = await getOrgDriftReport(100);
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data,
    });
  }
);

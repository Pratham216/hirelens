import {
  companyParamsSchema,
  companySlugChangeBodySchema,
  companyUpdateBodySchema,
  orgAdminResponseSchema,
} from "@hirelens/contracts/rest-org-admin";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import { updateCompanyDetails } from "../../services/org-admin/company-details.service";
import {
  applyCompanySlugChange,
  planCompanySlugChange,
} from "../../services/org-admin/company-slug-change.service";
import { respondWith } from "../../utils/respond-with.util";

function respondResult(
  res: Response,
  result: Record<string, unknown> | null,
  changed: boolean
): void {
  let status: number = StatusCodes.NOT_FOUND;
  if (result) {
    status = changed ? StatusCodes.OK : StatusCodes.CONFLICT;
  }
  respondWith(
    res,
    orgAdminResponseSchema,
    { statusCode: status, data: result ?? {} },
    status
  );
}

export const previewCompanySlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id, profileId } = companyParamsSchema.parse(req.params);
    const body = companySlugChangeBodySchema.parse(req.body);
    const plan = await planCompanySlugChange(id, profileId, body.slug);
    respondResult(res, plan ? { ...plan } : null, true);
  }
);

export const changeCompanySlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id, profileId } = companyParamsSchema.parse(req.params);
    const body = companySlugChangeBodySchema.parse(req.body);
    const result = await applyCompanySlugChange(
      id,
      profileId,
      body.slug,
      body.expectedCurrentSlug ?? null
    );
    respondResult(res, result ? { ...result } : null, Boolean(result?.changed));
  }
);

export const patchCompany = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id, profileId } = companyParamsSchema.parse(req.params);
    const { expectedName, ...patch } = companyUpdateBodySchema.parse(req.body);
    const result = await updateCompanyDetails(
      id,
      profileId,
      patch,
      expectedName
    );
    respondResult(res, result ? { ...result } : null, Boolean(result?.changed));
  }
);

import {
  companyParamsSchema,
  companyWebsiteChangeBodySchema,
  orgAdminResponseSchema,
  orgIdParamsSchema,
  orgSlugChangeBodySchema,
} from "@hirelens/contracts/rest-org-admin";
import type { Request, Response } from "express";
import { StatusCodes } from "../../constants/status-codes";
import { asyncHandler } from "../../middleware/async-handler.middleware";
import {
  applyCompanyWebsiteChange,
  planCompanyWebsiteChange,
} from "../../services/org-admin/company-website-change.service";
import {
  applyOrgSlugChange,
  planOrgSlugChange,
} from "../../services/org-admin/org-slug-change.service";
import { respondWith } from "../../utils/respond-with.util";

function respondNotFound(res: Response): void {
  respondWith(
    res,
    orgAdminResponseSchema,
    { statusCode: StatusCodes.NOT_FOUND, data: {} },
    StatusCodes.NOT_FOUND
  );
}

export const previewOrgSlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = orgIdParamsSchema.parse(req.params);
    const body = orgSlugChangeBodySchema.parse(req.body);
    const plan = await planOrgSlugChange(
      id,
      body.slug,
      body.rewriteClientEmails ?? true
    );
    if (!plan) {
      respondNotFound(res);
      return;
    }
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data: plan,
    });
  }
);

export const changeOrgSlug = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = orgIdParamsSchema.parse(req.params);
    const body = orgSlugChangeBodySchema.parse(req.body);
    const result = await applyOrgSlugChange(
      id,
      body.slug,
      body.rewriteClientEmails ?? true,
      body.expectedCurrentSlug ?? null
    );
    if (!result) {
      respondNotFound(res);
      return;
    }
    const status = result.changed ? StatusCodes.OK : StatusCodes.CONFLICT;
    respondWith(
      res,
      orgAdminResponseSchema,
      { statusCode: status, data: result },
      status
    );
  }
);

export const previewCompanyWebsite = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id, profileId } = companyParamsSchema.parse(req.params);
    const body = companyWebsiteChangeBodySchema.parse(req.body);
    const plan = await planCompanyWebsiteChange(
      id,
      profileId,
      body.website,
      body.rewriteClientEmails ?? true
    );
    if (!plan) {
      respondNotFound(res);
      return;
    }
    respondWith(res, orgAdminResponseSchema, {
      statusCode: StatusCodes.OK,
      data: plan,
    });
  }
);

export const changeCompanyWebsite = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id, profileId } = companyParamsSchema.parse(req.params);
    const body = companyWebsiteChangeBodySchema.parse(req.body);
    const result = await applyCompanyWebsiteChange(
      id,
      profileId,
      body.website,
      body.rewriteClientEmails ?? true,
      body.expectedCurrentWebsite ?? null
    );
    if (!result) {
      respondNotFound(res);
      return;
    }
    const status = result.changed ? StatusCodes.OK : StatusCodes.CONFLICT;
    respondWith(
      res,
      orgAdminResponseSchema,
      { statusCode: status, data: result },
      status
    );
  }
);

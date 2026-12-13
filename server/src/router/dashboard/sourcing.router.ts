import {
  createCustomSourcingOption,
  deleteCustomSourcingOption,
  getCustomSourcingOptions,
  updateCustomSourcingOption,
} from "@controller/hirelens/dashboard/custom-sourcing-option.controller";
import {
  sourcingOptionBodySchema,
  sourcingOptionParamsSchema,
} from "@hirelens/contracts/rest-dashboard";
import { authedRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

authedRoute(
  router,
  "get",
  "/custom-sourcing-options",
  {},
  getCustomSourcingOptions
);
authedRoute(
  router,
  "post",
  "/custom-sourcing-options",
  { body: sourcingOptionBodySchema },
  createCustomSourcingOption
);
authedRoute(
  router,
  "put",
  "/custom-sourcing-options/:id",
  { params: sourcingOptionParamsSchema, body: sourcingOptionBodySchema },
  updateCustomSourcingOption
);
authedRoute(
  router,
  "delete",
  "/custom-sourcing-options/:id",
  { params: sourcingOptionParamsSchema },
  deleteCustomSourcingOption
);

export default router;

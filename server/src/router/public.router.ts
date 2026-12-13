import { searchLocationsController } from "@controller/hirelens/public/search-locations.controller";
import { searchLocationsQuerySchema } from "@hirelens/contracts/rest-public";
import { publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

publicRoute(
  router,
  "get",
  "/locations/search",
  { query: searchLocationsQuerySchema },
  searchLocationsController
);


export default router;

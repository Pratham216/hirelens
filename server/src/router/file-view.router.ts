import { getFileViewLink } from "@controller/hirelens/file-view/file-view-link.controller";
import { fileViewLinkBodySchema } from "@hirelens/contracts/rest-docx";
import { authedRoute } from "@utils/authed-route.util";
import express from "express";

const router = express.Router();

authedRoute(
  router,
  "post",
  "/files/view-link",
  { body: fileViewLinkBodySchema },
  getFileViewLink
);

export default router;

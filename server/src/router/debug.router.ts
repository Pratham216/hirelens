import { e2eOtp } from "@controller/debug/e2e-otp.controller";
import { publicRoute } from "@utils/authed-route.util";
import { Router } from "express";
import { z } from "zod";

const router = Router();

const e2eOtpQuerySchema = z.object({
  email: z.string().min(3).max(320),
  code: z.string().min(16).max(128),
});

publicRoute(router, "get", "/e2e-otp", { query: e2eOtpQuerySchema }, e2eOtp);

export default router;

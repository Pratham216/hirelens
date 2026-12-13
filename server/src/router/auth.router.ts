import { changePassword } from "@controller/hirelens/auth/change-password.controller";
import { confirmLogin } from "@controller/hirelens/auth/confirm-login.controller";
import { contactSalesEmail } from "@controller/hirelens/auth/contact-sales-email.controller";
import { forgotToken } from "@controller/hirelens/auth/forgot-token.controller";
import { googleLogin } from "@controller/hirelens/auth/google-login.controller";
import { login } from "@controller/hirelens/auth/login.controller";
import { logout } from "@controller/hirelens/auth/logout.controller";
import { otpVerification } from "@controller/hirelens/auth/otp-verification.controller";
import { refresh } from "@controller/hirelens/auth/refresh.controller";
import { register } from "@controller/hirelens/auth/register.controller";
import { resendOtp } from "@controller/hirelens/auth/resend-otp.controller";
import { resetPassword } from "@controller/hirelens/auth/reset-password.controller";
import { sessionSwitchOtp } from "@controller/hirelens/auth/session-switch-otp.controller";
import { userInformation } from "@controller/hirelens/auth/user-information.controller";
import {
  changePasswordSchema,
  confirmLoginSchema,
  emailBodySchema,
  forgotPasswordQuerySchema,
  googleLoginSchema,
  loginSchema,
  otpVerificationSchema,
  refreshSchema,
  registerSchema,
  resetPasswordQuerySchema,
  resetPasswordSchema,
  sessionSwitchOtpSchema,
} from "@hirelens/contracts/rest-auth";
import { deviceIdMiddleware } from "@middleware/device-id.middleware";
import { requireAllowedOrigin } from "@middleware/origin-check.middleware";
import { authRateLimit } from "@middleware/rate-limit.middleware";
import { authedRoute, publicRoute } from "@utils/authed-route.util";
import { Router } from "express";

const router = Router();

router.use(requireAllowedOrigin);
router.use(deviceIdMiddleware);

publicRoute(router, "post", "/register", { body: registerSchema }, register, [
  authRateLimit,
]);

publicRoute(router, "post", "/login", { body: loginSchema }, login, [
  authRateLimit,
]);

publicRoute(
  router,
  "post",
  "/google",
  { body: googleLoginSchema },
  googleLogin,
  [authRateLimit]
);
publicRoute(
  router,
  "post",
  "/confirm-login",
  { body: confirmLoginSchema },
  confirmLogin,
  [authRateLimit]
);
publicRoute(
  router,
  "post",
  "/session-switch/otp",
  { body: sessionSwitchOtpSchema },
  sessionSwitchOtp,
  [authRateLimit]
);
publicRoute(router, "post", "/refresh", { body: refreshSchema }, refresh);

authedRoute(router, "post", "/logout", {}, logout);

publicRoute(
  router,
  "post",
  "/forgot-token",
  { body: emailBodySchema },
  forgotToken,
  [authRateLimit]
);

publicRoute(
  router,
  "post",
  "/otp-verification",
  { query: forgotPasswordQuerySchema, body: otpVerificationSchema },
  otpVerification,
  [authRateLimit]
);

publicRoute(
  router,
  "post",
  "/reset-password",
  { query: resetPasswordQuerySchema, body: resetPasswordSchema },
  resetPassword,
  [authRateLimit]
);
publicRoute(
  router,
  "post",
  "/resend-otp",
  { query: forgotPasswordQuerySchema, body: emailBodySchema },
  resendOtp,
  [authRateLimit]
);
authedRoute(
  router,
  "post",
  "/change-password",
  { body: changePasswordSchema },
  changePassword
);

publicRoute(router, "get", "/userinformation", {}, userInformation);
authedRoute(router, "post", "/premiumEmail", {}, contactSalesEmail);

export default router;

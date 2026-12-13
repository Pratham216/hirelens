import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { paths } from "@/routes/route-paths";
import { notify } from "@/services/notify";

import type { OTPLocationState } from "@/types/auth";
export function useOtpGuard() {
  const location = useLocation();
  const state = location.state as OTPLocationState | null | undefined;
  const email = state?.email;
  const guardToastShownRef = useRef(false);

  useEffect(() => {
    if (email || guardToastShownRef.current) {
      return;
    }
    guardToastShownRef.current = true;
    notify.error("Page not allowed");
  }, [email]);

  return {
    email,
    isForgotPassword: state?.isForgotPassword ?? false,
    isNewAccount: state?.isNewAccount ?? false,
    redirectTo: email ? null : paths.signIn(),
  };
}

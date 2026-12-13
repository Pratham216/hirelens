import { AnimatePresence, motion } from "motion/react";
import { createContext, useContext, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AuthBanner } from "@/components/content/auth-banner";
import { AuthLayout } from "@/components/content/auth-layout";
import { AUTH_FEATURES } from "@/constants/auth-features.constants";
import { preloadRoutePage } from "@/routes/load-route-page.util";
import {
  loadForgotPassword,
  loadNewPassword,
  loadOtpPage,
  loadSignIn,
} from "@/routes/route-page-loaders";
import { paths } from "@/routes/route-paths";

/** True inside AuthShell, so pages' own AuthLayout renders only the form. */
export const AuthShellContext = createContext(false);
export const useInAuthShell = () => useContext(AuthShellContext);

function bannerFor(pathname: string) {
  const isSignIn = pathname === paths.signIn();
  if (isSignIn) {
    return {
      type: "signin" as const,
      tagline: "See the evidence behind every resume. You make the call.",
      target: paths.signIn(),
    };
  }
  return {
    type: "forgotpassword" as const,
    tagline: "Screen resumes against your job requirements, with evidence.",
    target: paths.signIn(),
  };
}

/**
 * Keeps the brand panel mounted while moving between sign in, sign up and
 * the password pages; only the form side cross-fades.
 */
export function AuthShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const banner = bannerFor(location.pathname);

  useEffect(() => {
    for (const loader of [
      loadSignIn,
      loadForgotPassword,
      loadOtpPage,
      loadNewPassword,
    ]) {
      preloadRoutePage(loader);
    }
  }, []);

  return (
    <AuthLayout
      banner={
        <AuthBanner
          features={AUTH_FEATURES}
          hideAccountLink={banner.type === "signin"}
          onLinkClick={() => navigate(banner.target)}
          tagline={
            <AnimatePresence initial={false} mode="wait">
              <motion.span
                animate={{ opacity: 1, y: 0 }}
                className="block"
                exit={{ opacity: 0, y: -6 }}
                initial={{ opacity: 0, y: 6 }}
                key={banner.tagline}
                transition={{ duration: 0.2 }}
              >
                {banner.tagline}
              </motion.span>
            </AnimatePresence>
          }
          type={banner.type}
        />
      }
    >
      <AuthShellContext.Provider value={true}>
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            initial={{ opacity: 0, x: 12 }}
            key={location.pathname}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </AuthShellContext.Provider>
    </AuthLayout>
  );
}

import type React from "react";
import { useCallback, useState } from "react";
import {
  Navigate,
  Route,
  BrowserRouter as Router,
  Routes,
} from "react-router-dom";
import { AuthShell } from "@/components/content/auth-shell";
import { ProcessingToastWatcher } from "@/hooks/progress/background-watch-tasks";
import { AuthProtectRoute } from "@/routes/guards/auth-protect-route";
import { ClientProtectRoute } from "@/routes/guards/client-protect-route";
import { LazyRoute } from "@/routes/lazy-route";
import { MainLayout } from "@/routes/main-layout";
import { PostHogRouteListener } from "@/routes/posthog-route-listener";
import { RemountRouterOnStuckNavigation } from "@/routes/remount-router-on-stuck-navigation";
import {
  loadChatPage,
  loadCronDashboard,
  loadDashboard,
  loadFinalPreview,
  loadForgotPassword,
  loadHomePage,
  loadPrivacyPage,
  loadTermsPage,
  loadScreeningCriteria,
  loadJdUpload,
  loadJobMoreDetails,
  loadJobs,
  loadLandingPage,
  loadNewPassword,
  loadNotFoundPage,
  loadShortlistedDashboard,
  loadOtpPage,
  loadSignIn,
  loadTalentPool,
} from "@/routes/route-page-loaders";
import { paths } from "@/routes/route-paths";

const AppRoutes: React.FC = () => {
  const [routerGeneration, setRouterGeneration] = useState(0);
  const remountRouter = useCallback(() => {
    setRouterGeneration((generation) => generation + 1);
  }, []);

  return (
    <Router key={routerGeneration}>
      <ProcessingToastWatcher />
      <RemountRouterOnStuckNavigation onRemount={remountRouter} />
      <PostHogRouteListener />
      <Routes>
        <Route
          element={<LazyRoute factory={loadHomePage} />}
          path={paths.home()}
        />
        <Route
          element={<LazyRoute factory={loadPrivacyPage} />}
          path={paths.privacy()}
        />
        <Route
          element={<LazyRoute factory={loadTermsPage} />}
          path={paths.terms()}
        />
        <Route element={<AuthShell />}>
          <Route
            element={<LazyRoute factory={loadSignIn} />}
            path={paths.signIn()}
          />
          <Route
            element={<Navigate replace to={paths.signIn()} />}
            path={paths.signUp()}
          />
          <Route
            element={<LazyRoute factory={loadForgotPassword} />}
            path={paths.forgotPassword()}
          />
          <Route
            element={<LazyRoute factory={loadNewPassword} />}
            path={paths.resetPassword()}
          />
          <Route
            element={<LazyRoute factory={loadOtpPage} />}
            path={paths.otp()}
          />
        </Route>


        <Route element={<MainLayout />}>
          <Route element={<AuthProtectRoute />}>
            <Route element={<ClientProtectRoute />}>
              <Route
                element={<LazyRoute factory={loadDashboard} />}
                path={paths.dashboard()}
              />
              <Route
                element={<LazyRoute factory={loadShortlistedDashboard} />}
                path={paths.dashboardShortlisted()}
              />
              <Route
                element={<LazyRoute factory={loadTalentPool} />}
                path={paths.talentPool()}
              />
              <Route
                element={<LazyRoute factory={loadChatPage} />}
                path={paths.chat()}
              />

            </Route>
          </Route>

          <Route element={<AuthProtectRoute />}>
            <Route
              element={<LazyRoute factory={loadJobs} />}
              path={paths.jobs()}
            />
            <Route
              element={<LazyRoute factory={loadJobMoreDetails} />}
              path={paths.jobDetailRoute()}
            />
          </Route>
        </Route>

        <Route element={<AuthProtectRoute />}>
          <Route element={<ClientProtectRoute />}>
            <Route
              element={<LazyRoute factory={loadLandingPage} />}
              path={paths.postJob()}
            />
            <Route
              element={<LazyRoute factory={loadJdUpload} />}
              path={paths.jdUpload()}
            />
            <Route
              element={<LazyRoute factory={loadScreeningCriteria} />}
              path={paths.criteria()}
            />
            <Route
              element={<LazyRoute factory={loadFinalPreview} />}
              path={paths.finalPreview()}
            />
          </Route>
        </Route>

        <Route
          element={<LazyRoute factory={loadCronDashboard} />}
          path={paths.adminCron()}
        />

        <Route element={<LazyRoute factory={loadNotFoundPage} />} path="*" />
      </Routes>
    </Router>
  );
};

export default AppRoutes;

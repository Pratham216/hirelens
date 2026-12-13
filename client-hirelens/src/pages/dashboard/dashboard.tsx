import { useLocation, useNavigate } from "react-router-dom";
import { DashboardJobProgressPanel } from "@/components/data-display/dashboard-job-progress";
import { Reveal, RevealGroup, RevealItem } from "@/components/primitives/motion-reveal";
import { DashboardRecentJobs } from "@/components/data-display/dashboard-recent-jobs";
import { DashboardNewCandidates } from "@/components/data-display/dashboard-new-candidates";
import {
  ErrorState,
  RouteLoadingFallback,
} from "@/components/primitives/ui-kit";
import { useDashboardAnalytics } from "@/hooks/query/dashboard-analytics";
import { useDashboardClearState } from "@/hooks/nav/use-dashboard-clear-state";
import {
  useDashboardDataQuery,
  useDashboardJobsQuery,
} from "@/hooks/query/use-dashboard-queries";
import { useUserData } from "@/hooks/query/use-user";
import { useLoaderTimeout } from "@/hooks/session/use-loader-timeout";
import { resolveDashboardCardPath } from "@/routes/route-paths";
import { DashboardCards } from "../../components/data-display/dashboard-cards";
import { WelcomeSection } from "../../components/data-display/welcome-section";

export default function DashBoard() {
  const userQuery = useUserData();
  const dashboardQuery = useDashboardDataQuery();
  const jobsQuery = useDashboardJobsQuery(4);
  const analyticsQuery = useDashboardAnalytics();
  const location = useLocation();
  const navigate = useNavigate();
  useDashboardClearState(Boolean(location.state?.clearJobPostingStates));
  const isPending = userQuery.isPending || dashboardQuery.isPending;
  const timedOut = useLoaderTimeout(isPending);

  if (isPending && !timedOut) {
    return <RouteLoadingFallback />;
  }

  if (dashboardQuery.isError || !dashboardQuery.data) {
    const error = dashboardQuery.isError ? dashboardQuery.error : null;
    return (
      <div>
        <div className="mt-20 mr-4 ml-36 p-4">
          <ErrorState
            error={
              error instanceof Error
                ? error.message
                : "Dashboard is taking too long to load. Please try again."
            }
            onRetry={() => window.location.reload()}
            title="Could not load dashboard"
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mt-20 mr-4 ml-36 space-y-5 px-4 pb-10">
        <Reveal>
          <WelcomeSection userName={userQuery.data?.name} />
        </Reveal>
        <DashboardCards
          dashboardData={dashboardQuery.data}
          onCardClick={(filter) => navigate(resolveDashboardCardPath(filter))}
        />
        <RevealGroup className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <RevealItem className="h-full">
            <DashboardNewCandidates
              candidates={analyticsQuery.data?.newCandidates ?? []}
              isLoading={analyticsQuery.isPending}
              total={analyticsQuery.data?.unreviewedTotal ?? 0}
            />
          </RevealItem>
          <RevealItem className="h-full">
            <DashboardJobProgressPanel
              isLoading={analyticsQuery.isPending}
              jobs={analyticsQuery.data?.jobProgress ?? []}
            />
          </RevealItem>
          <RevealItem className="h-full">
            <DashboardRecentJobs
              isLoading={jobsQuery.isPending}
              jobs={jobsQuery.data ?? []}
            />
          </RevealItem>
        </RevealGroup>
      </div>
    </div>
  );
}

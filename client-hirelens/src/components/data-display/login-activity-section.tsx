import { LoginEventsTable } from "@/components/data-display/login-events-table";
import { LoginStatsTable } from "@/components/data-display/login-stats-table";
import { LinkButton } from "@/components/primitives/link-button";
import { ErrorState, Loader, StatCard } from "@/components/primitives/ui-kit";
import { useLoginActivityAdmin } from "@/hooks/flow/use-login-activity-admin";

export function LoginActivitySection({ token }: { token: string }) {
  const activity = useLoginActivityAdmin(token);
  const { statsQuery, eventsQuery } = activity;

  if (statsQuery.isPending) {
    return <Loader message="Loading login activity..." />;
  }
  if (statsQuery.isError) {
    return (
      <ErrorState
        error="Failed to load login activity."
        onRetry={activity.refresh}
      />
    );
  }

  const { users, dailySignInFlagThreshold } = statsQuery.data;
  const sum = (key: "signIns" | "signOuts" | "otpsSent") =>
    users.reduce((total, user) => total + user[key], 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <StatCard title="Users tracked" value={users.length} />
        <StatCard title="Sign-ins" value={sum("signIns")} />
        <StatCard title="Sign-outs" value={sum("signOuts")} />
        <StatCard title="OTPs sent" value={sum("otpsSent")} />
        <StatCard
          title="Flag at sign-ins/day"
          value={dailySignInFlagThreshold}
        />
      </div>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-fg text-xl">Per-user totals</h2>
          <LinkButton
            disabled={statsQuery.isFetching || eventsQuery.isFetching}
            emphasis="subtle"
            onClick={activity.refresh}
          >
            {statsQuery.isFetching || eventsQuery.isFetching
              ? "Refreshing..."
              : "Refresh"}
          </LinkButton>
        </div>
        <LoginStatsTable users={users} />
      </section>

      <section className="flex flex-col gap-2">
        <h2 className="font-semibold text-fg text-xl">All login events</h2>
        {eventsQuery.isError ? (
          <ErrorState
            error="Failed to load login events."
            onRetry={activity.refresh}
          />
        ) : (
          <LoginEventsTable
            data={eventsQuery.data}
            filters={activity.filters}
            isFetching={eventsQuery.isFetching}
            pagination={activity.pagination}
          />
        )}
      </section>
    </div>
  );
}

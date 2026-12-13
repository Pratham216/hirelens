import type React from "react";
import { useState } from "react";
import { AdminOrgsSection } from "@/components/data-display/admin-orgs-section";
import { CronJobsPanel } from "@/components/data-display/cron-dashboard-panels";
import { CronLogsPanel } from "@/components/data-display/cron-logs-panel";
import { LoginActivitySection } from "@/components/data-display/login-activity-section";
import { CronLoginForm } from "@/components/forms/cron-login-form";
import { ErrorMessage } from "@/components/forms/error-message";
import { FilterChipButton } from "@/components/primitives/filter-chip-button";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { useCronDashboard } from "@/hooks/flow/use-cron-dashboard";

type AdminTab = "cron" | "orgs" | "logins";

const ADMIN_TAB_LABELS: Record<AdminTab, string> = {
  cron: "Cron Jobs",
  orgs: "Orgs & Users",
  logins: "Login Activity",
};

const CronDashboard: React.FC = () => {
  const [tab, setTab] = useState<AdminTab>("cron");
  const {
    loginForm,
    token,
    jobsQuery,
    logsQuery,
    formError,
    selectedJobId,
    isUpdatingJob,
    triggeringJobId,
    editSchedule,
    setEditSchedule,
    expandedLogId,
    setExpandedLogId,
    fetchJobs,
    fetchLogs,
    updateJobStatus,
    updateJobSchedule,
    triggerJobNow,
    onLoginSubmit,
    logout,
  } = useCronDashboard();

  if (!token) {
    return (
      <CronLoginForm
        authError={formError}
        form={loginForm}
        onSubmit={onLoginSubmit}
      />
    );
  }

  const authError = jobsQuery.isError
    ? "Failed to load cron jobs. Check System Admin token."
    : formError;

  return (
    <div className="min-h-screen bg-surface-muted p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="mb-2 font-semibold text-2xl tracking-tight">
          System Admin
        </h1>
        <SecondaryButton onClick={logout}>Logout System Admin</SecondaryButton>
      </div>

      <div className="mb-4 flex gap-2">
        {(Object.keys(ADMIN_TAB_LABELS) as AdminTab[]).map((value) => (
          <FilterChipButton
            active={tab === value}
            key={value}
            onClick={() => setTab(value)}
          >
            {ADMIN_TAB_LABELS[value]}
          </FilterChipButton>
        ))}
      </div>

      <ErrorMessage message={authError} type="error" />

      {tab === "cron" ? (
        <div className="flex flex-col gap-4 md:flex-row md:items-start">
          <CronJobsPanel
            isUpdatingJob={isUpdatingJob}
            jobsQuery={jobsQuery}
            onRefresh={fetchJobs}
            onSelect={fetchLogs}
            onTrigger={triggerJobNow}
            onUpdateStatus={updateJobStatus}
            selectedJobId={selectedJobId}
            triggeringJobId={triggeringJobId}
          />
          <CronLogsPanel
            expandedLog={{ id: expandedLogId, onChange: setExpandedLogId }}
            isUpdatingJob={isUpdatingJob}
            logsQuery={logsQuery}
            onRefreshLogs={fetchLogs}
            onUpdateSchedule={updateJobSchedule}
            scheduleDraft={{ value: editSchedule, onChange: setEditSchedule }}
            selectedJobId={selectedJobId}
          />
        </div>
      ) : null}
      {tab === "orgs" ? <AdminOrgsSection /> : null}
      {tab === "logins" ? <LoginActivitySection token={token} /> : null}
    </div>
  );
};

export default CronDashboard;

import { useAppForm } from "@hirelens/client-utils/app-form";
import { useState } from "react";
import { useSessionStorage } from "usehooks-ts";
import { STORAGE_KEYS } from "@/constants/storage-keys";
import { useCronJobMutations } from "@/hooks/mutation/use-admin-mutations";
import {
  useCronJobsQuery,
  useCronLogsQuery,
} from "@/hooks/query/use-admin-queries";
import type { CronLoginFormData } from "@/schemas/admin-cron-dashboard-cron-login-schema";
import {
  CRON_LOGIN_FORM_DEFAULTS,
  cronLoginSchema,
} from "@/schemas/admin-cron-dashboard-cron-login-schema";
import { AUTH_FORM_VALIDATION } from "@/schemas/form-validation-defaults";
import { loginSystemAdmin } from "@/services/admin-cron-dashboard-cron-dashboard-api";
import type { CronJob } from "@/types/admin";

const ADMIN_TOKEN_KEY = STORAGE_KEYS.SYSTEM_ADMIN_TOKEN;

const readAdminToken = (raw: string): string | null => {
  try {
    return JSON.parse(raw) as string | null;
  } catch {
    return raw;
  }
};

const ADMIN_TOKEN_STORAGE_OPTIONS = { deserializer: readAdminToken };

export function useCronDashboard() {
  const [token, setToken, removeToken] = useSessionStorage<string | null>(
    ADMIN_TOKEN_KEY,
    null,
    ADMIN_TOKEN_STORAGE_OPTIONS
  );
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [editSchedule, setEditSchedule] = useState<string | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const loginForm = useAppForm<CronLoginFormData>(
    cronLoginSchema,
    CRON_LOGIN_FORM_DEFAULTS,
    { ...AUTH_FORM_VALIDATION }
  );

  const jobsQuery = useCronJobsQuery(token);
  const logsQuery = useCronLogsQuery(token, selectedJobId);
  const { updateStatus, updateSchedule, triggerNow } =
    useCronJobMutations(token);

  const fetchLogs = (jobId: string) => {
    setSelectedJobId(jobId);
    const schedule = jobsQuery.data?.find((j) => j._id === jobId)?.schedule;
    if (schedule) {
      setEditSchedule(schedule);
    }
  };

  const updateJobStatus = async (job: CronJob) => {
    const newStatus = job.status === "active" ? "paused" : "active";
    await updateStatus.mutateAsync({ jobId: job._id, status: newStatus });
  };

  const updateJobSchedule = async () => {
    if (!(selectedJobId && editSchedule)) {
      return;
    }
    await updateSchedule.mutateAsync({
      jobId: selectedJobId,
      schedule: editSchedule,
    });
  };

  const triggerJobNow = async (jobId: string) => {
    await triggerNow.mutateAsync(jobId);
  };

  const onLoginSubmit = loginForm.handleSubmit(async (data) => {
    loginForm.clearErrors("root");
    await loginSystemAdmin(data.email, data.password).then(
      (accessToken) => {
        setToken(accessToken);
        loginForm.reset({ email: data.email, password: "" });
      },
      () => {
        loginForm.setError("root", {
          type: "manual",
          message: "Invalid System Admin credentials or login failed.",
        });
      }
    );
  });

  const logout = () => {
    removeToken();
    setSelectedJobId(null);
  };

  const formError =
    loginForm.formState.errors.root?.message ??
    loginForm.formState.errors.email?.message ??
    loginForm.formState.errors.password?.message ??
    null;

  return {
    loginForm,
    token,
    jobsQuery,
    logsQuery,
    formError,
    selectedJobId,
    isUpdatingJob: updateStatus.isPending || updateSchedule.isPending,
    triggeringJobId: triggerNow.isPending
      ? (triggerNow.variables ?? null)
      : null,
    editSchedule,
    setEditSchedule,
    expandedLogId,
    setExpandedLogId,
    fetchJobs: () => jobsQuery.refetch(),
    fetchLogs,
    updateJobStatus,
    updateJobSchedule,
    triggerJobNow,
    onLoginSubmit,
    logout,
  };
}

import { adminApiClient } from "@/api/client/admin-api-client";
import type { CronJob, CronJobLog } from "@/types/admin";

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function fetchCronJobs(token: string): Promise<CronJob[]> {
  const res = await adminApiClient.get<{ data: CronJob[] }>("/cron/jobs", {
    headers: authHeaders(token),
  });
  return res.data.data;
}

export async function fetchCronJobLogs(
  token: string,
  jobId: string
): Promise<CronJobLog[]> {
  const res = await adminApiClient.get<{ data: CronJobLog[] }>(
    `/cron/jobs/${jobId}/logs`,
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

export async function patchCronJob(
  token: string,
  jobId: string,
  body: { status?: string; schedule?: string }
): Promise<void> {
  await adminApiClient.patch(`/cron/jobs/${jobId}`, body, {
    headers: authHeaders(token),
  });
}

export async function triggerCronJob(
  token: string,
  jobId: string
): Promise<void> {
  await adminApiClient.post(
    `/cron/jobs/${jobId}/trigger`,
    {},
    { headers: authHeaders(token) }
  );
}

export async function loginSystemAdmin(
  email: string,
  password: string
): Promise<string> {
  const res = await adminApiClient.post<{ data: { access_token: string } }>(
    "/system-admin/login",
    { email, password }
  );
  return res.data.data.access_token;
}

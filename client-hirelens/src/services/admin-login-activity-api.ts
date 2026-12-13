import type {
  LoginActivityEventsPage,
  LoginActivityEventType,
  LoginActivityStats,
} from "@hirelens/contracts/rest-login-activity-admin";
import { adminApiClient } from "@/api/client/admin-api-client";

export interface LoginEventsParams {
  page: number;
  limit: number;
  email: string;
  type: LoginActivityEventType | "";
}

function authHeaders(token: string) {
  return { Authorization: `Bearer ${token}` };
}

export async function fetchLoginEvents(
  token: string,
  params: LoginEventsParams
): Promise<LoginActivityEventsPage> {
  const res = await adminApiClient.get<{ data: LoginActivityEventsPage }>(
    "/login-activity-admin/events",
    {
      headers: authHeaders(token),
      params: {
        page: params.page,
        limit: params.limit,
        email: params.email || undefined,
        type: params.type || undefined,
      },
    }
  );
  return res.data.data;
}

export async function fetchLoginStats(
  token: string
): Promise<LoginActivityStats> {
  const res = await adminApiClient.get<{ data: LoginActivityStats }>(
    "/login-activity-admin/stats",
    { headers: authHeaders(token) }
  );
  return res.data.data;
}

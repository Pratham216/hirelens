import type {
  LoginActivityEventsPage,
  LoginActivityEventsQuery,
  LoginActivityStats,
} from "@hirelens/contracts/rest-login-activity-admin";
import {
  countDevicesByUserSince,
  countLoginEvents,
  findAllUserLoginStats,
  findLoginEventsPage,
} from "@queries/login-activity-admin.queries";
import { istDayStart } from "../../utils/ist-day.util";
import { resolveDailySignInFlagThreshold } from "./login-flag.service";

const toIso = (value: Date | null | undefined) =>
  value ? new Date(value).toISOString() : null;

export async function listLoginEventsForAdmin(
  query: LoginActivityEventsQuery
): Promise<LoginActivityEventsPage> {
  const filter = { email: query.email || undefined, type: query.type };
  const [docs, total] = await Promise.all([
    findLoginEventsPage(filter, (query.page - 1) * query.limit, query.limit),
    countLoginEvents(filter),
  ]);
  return {
    events: docs.map((doc) => ({
      id: String(doc._id),
      userId: String(doc.userId),
      email: doc.email ?? "",
      type: doc.type,
      method: doc.method ?? null,
      ip: doc.ip ?? "",
      userAgent: doc.userAgent ?? "",
      deviceId: doc.deviceId ?? "",
      createdAt: toIso(doc.createdAt) ?? "",
    })),
    page: query.page,
    limit: query.limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
}

export async function getLoginStatsForAdmin(): Promise<LoginActivityStats> {
  const [docs, dailySignInFlagThreshold, devicesToday] = await Promise.all([
    findAllUserLoginStats(),
    resolveDailySignInFlagThreshold(),
    countDevicesByUserSince(istDayStart(new Date())),
  ]);
  return {
    users: docs.map((doc) => ({
      userId: String(doc.userId),
      email: doc.email ?? "",
      signIns: doc.signIns ?? 0,
      signOuts: doc.signOuts ?? 0,
      otpsSent: doc.otpsSent ?? 0,
      devicesToday: devicesToday.get(String(doc.userId)) ?? 0,
      lastSignInAt: toIso(doc.lastSignInAt),
      lastSignInIp: doc.lastSignInIp ?? null,
      lastFlaggedDay: doc.lastFlaggedDay ?? null,
    })),
    dailySignInFlagThreshold,
  };
}

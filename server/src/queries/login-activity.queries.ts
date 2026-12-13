import mongoose from "mongoose";
import type {
  LoginEventType,
  LoginMethod,
} from "../constants/login-activity.constants";
import { AuthSecuritySettings } from "../model/auth-security-settings.model";
import { LoginEvent } from "../model/login-event.model";
import { UserLoginStats } from "../model/user-login-stats.model";

const SETTINGS_KEY = "default";

export interface LoginEventInput {
  userId: string;
  email: string;
  type: LoginEventType;
  method: LoginMethod | null;
  ip: string;
  userAgent: string;
  deviceId: string;
  sessionId: string;
  at: Date;
}

export interface LoginStatsIncrement {
  signIns?: number;
  signOuts?: number;
  otpsSent?: number;
}

export interface UserLoginActivityRow {
  userId: string;
  email: string;
  signIns: number;
  signOuts: number;
  otpsSent: number;
  distinctIps: number;
}

const toObjectId = (id: string) => new mongoose.Types.ObjectId(id);

export async function insertLoginEvent(input: LoginEventInput): Promise<void> {
  await LoginEvent.create({
    userId: toObjectId(input.userId),
    email: input.email,
    type: input.type,
    method: input.method,
    ip: input.ip,
    userAgent: input.userAgent,
    deviceId: input.deviceId,
    sessionId: input.sessionId,
    createdAt: input.at,
  });
}

export async function incrementUserLoginStats(
  userId: string,
  email: string,
  increment: LoginStatsIncrement,
  lastSignIn: { at: Date; ip: string } | null
): Promise<void> {
  const set: Record<string, unknown> = { email };
  if (lastSignIn) {
    set.lastSignInAt = lastSignIn.at;
    set.lastSignInIp = lastSignIn.ip;
  }
  await UserLoginStats.updateOne(
    { userId: toObjectId(userId) },
    { $inc: increment, $set: set },
    { upsert: true }
  );
}

export function countSignInsSince(userId: string, since: Date) {
  return LoginEvent.countDocuments({
    userId: toObjectId(userId),
    type: "sign_in",
    createdAt: { $gte: since },
  });
}

export async function findDistinctSignInIpsSince(
  userId: string,
  since: Date
): Promise<string[]> {
  const ips = await LoginEvent.distinct("ip", {
    userId: toObjectId(userId),
    type: "sign_in",
    createdAt: { $gte: since },
  });
  return ips.filter((ip): ip is string => typeof ip === "string" && ip !== "");
}

export async function findSignInDeviceIdsSince(
  userId: string,
  since: Date
): Promise<string[]> {
  const ids = await LoginEvent.distinct("deviceId", {
    userId: toObjectId(userId),
    type: "sign_in",
    createdAt: { $gte: since },
  });
  return ids.filter((id): id is string => typeof id === "string" && id !== "");
}

export async function findLastDeviceVerifiedAt(
  userId: string
): Promise<Date | null> {
  const doc = await LoginEvent.findOne({
    userId: toObjectId(userId),
    type: "sign_in",
    method: "device_verified",
  })
    .sort({ createdAt: -1 })
    .select("createdAt")
    .lean()
    .exec();
  return doc?.createdAt ?? null;
}

export async function claimDailyFlag(
  userId: string,
  dayKey: string
): Promise<boolean> {
  const result = await UserLoginStats.updateOne(
    { userId: toObjectId(userId), lastFlaggedDay: { $ne: dayKey } },
    { $set: { lastFlaggedDay: dayKey } }
  );
  return result.modifiedCount === 1;
}

export async function findDailySignInFlagThreshold(): Promise<number | null> {
  const doc = await AuthSecuritySettings.findOne(
    { key: SETTINGS_KEY },
    "dailySignInFlagThreshold",
    { lean: true }
  ).exec();
  return doc?.dailySignInFlagThreshold ?? null;
}

const countType = (type: LoginEventType) => ({
  $sum: { $cond: [{ $eq: ["$type", type] }, 1, 0] },
});

export async function aggregateLoginActivity(
  start: Date,
  end: Date
): Promise<UserLoginActivityRow[]> {
  const rows = await LoginEvent.aggregate<{
    _id: mongoose.Types.ObjectId;
    email: string;
    signIns: number;
    signOuts: number;
    otpsSent: number;
    ips: string[];
  }>([
    { $match: { createdAt: { $gte: start, $lt: end } } },
    {
      $group: {
        _id: "$userId",
        email: { $last: "$email" },
        signIns: countType("sign_in"),
        signOuts: countType("sign_out"),
        otpsSent: countType("otp_sent"),
        ips: { $addToSet: "$ip" },
      },
    },
    { $sort: { signIns: -1 } },
  ]);
  return rows.map((row) => ({
    userId: String(row._id),
    email: row.email,
    signIns: row.signIns,
    signOuts: row.signOuts,
    otpsSent: row.otpsSent,
    distinctIps: row.ips.filter((ip) => ip !== "").length,
  }));
}

export async function countDistinctIpsBetween(
  start: Date,
  end: Date
): Promise<number> {
  const ips = await LoginEvent.distinct("ip", {
    createdAt: { $gte: start, $lt: end },
  });
  return ips.filter((ip) => typeof ip === "string" && ip !== "").length;
}

export async function findSignInContextBySession(
  userId: string,
  sessionId: string
): Promise<{ ip: string; userAgent: string; deviceId: string } | null> {
  const doc = await LoginEvent.findOne(
    { userId: toObjectId(userId), sessionId, type: "sign_in" },
    "ip userAgent deviceId",
    { lean: true, sort: { createdAt: -1 } }
  ).exec();
  if (!doc) {
    return null;
  }
  return {
    ip: doc.ip ?? "",
    userAgent: doc.userAgent ?? "",
    deviceId: doc.deviceId ?? "",
  };
}

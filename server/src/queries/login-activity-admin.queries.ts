import { escapeRegExp } from "@hirelens/shared-utils/escape-regexp";
import type mongoose from "mongoose";
import type { LoginEventType } from "../constants/login-activity.constants";
import { LoginEvent } from "../model/login-event.model";
import { UserLoginStats } from "../model/user-login-stats.model";

export interface LoginEventListFilter {
  email?: string;
  type?: LoginEventType;
}

function loginEventMatch(filter: LoginEventListFilter) {
  const match: Record<string, unknown> = {};
  if (filter.email) {
    match.email = { $regex: escapeRegExp(filter.email), $options: "i" };
  }
  if (filter.type) {
    match.type = filter.type;
  }
  return match;
}

export function findLoginEventsPage(
  filter: LoginEventListFilter,
  skip: number,
  limit: number
) {
  return LoginEvent.find(loginEventMatch(filter))
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean()
    .exec();
}

export function countLoginEvents(filter: LoginEventListFilter) {
  return LoginEvent.countDocuments(loginEventMatch(filter)).exec();
}

export function findAllUserLoginStats() {
  return UserLoginStats.find({})
    .sort({ lastSignInAt: -1, _id: -1 })
    .lean()
    .exec();
}

export async function countDevicesByUserSince(
  since: Date
): Promise<Map<string, number>> {
  const rows = await LoginEvent.aggregate<{
    _id: mongoose.Types.ObjectId;
    devices: string[];
  }>([
    { $match: { createdAt: { $gte: since }, deviceId: { $nin: ["", null] } } },
    { $group: { _id: "$userId", devices: { $addToSet: "$deviceId" } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.devices.length]));
}

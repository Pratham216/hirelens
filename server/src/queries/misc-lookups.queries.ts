import { SystemAdminUser } from "../model/system-admin-user.model";

function normalizeSystemAdminEmail(rawEmail: unknown): string {
  return typeof rawEmail === "string" ? rawEmail.toLowerCase().trim() : "";
}

export function findActiveSystemAdminByEmail(rawEmail: unknown) {
  return SystemAdminUser.findOne({
    email: normalizeSystemAdminEmail(rawEmail),
    isActive: true,
  });
}

export async function touchSystemAdminLastLogin(
  admin: InstanceType<typeof SystemAdminUser>
): Promise<void> {
  admin.lastLoginAt = new Date();
  await admin.save();
}

import {
  findActiveSystemAdminByEmail,
  touchSystemAdminLastLogin,
} from "@queries/misc-lookups.queries";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getEnv } from "../../utils/runtime-config.util";

export function findActiveSystemAdminForLogin(rawEmail: unknown) {
  return findActiveSystemAdminByEmail(rawEmail);
}

export function recordSystemAdminLogin(
  admin: Parameters<typeof touchSystemAdminLastLogin>[0]
) {
  return touchSystemAdminLastLogin(admin);
}

const SYSTEM_ADMIN_JWT_TTL = "8h";

export function verifySystemAdminPassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}

export interface SystemAdminTokenClaims {
  adminId: string;
  email: string;
}

export function mintSystemAdminToken(claims: SystemAdminTokenClaims): string {
  const accessTokenSecret =
    getEnv("SYSTEM_ADMIN_ACCESS_TOKEN_SECRET") ||
    getEnv("ACCESS_TOKEN_SECRET") ||
    "";
  return jwt.sign(
    {
      _id: claims.adminId,
      email: claims.email,
      role: "system_admin",
      isSystemAdmin: true,
    },
    accessTokenSecret,
    { expiresIn: SYSTEM_ADMIN_JWT_TTL }
  );
}

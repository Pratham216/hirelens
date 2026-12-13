import { isDeployedEnv } from "./app-env";

const isDeployed = isDeployedEnv;

export interface CookieOptionsShape {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "none" | "lax";
  partitioned: boolean;
  path: string;
  maxAge?: number;
}

export const accessTokenCookieOptions: CookieOptionsShape = {
  httpOnly: false,
  secure: isDeployed,
  sameSite: isDeployed ? "none" : "lax",
  partitioned: isDeployed,
  path: "/",
};

export const refreshTokenCookieOptions: CookieOptionsShape = {
  httpOnly: true,
  secure: isDeployed,
  sameSite: isDeployed ? "none" : "lax",
  partitioned: isDeployed,
  path: "/",
};

export const DEVICE_ID_COOKIE = "hg_device_id";

export const deviceIdCookieOptions: CookieOptionsShape = {
  httpOnly: true,
  secure: isDeployed,
  sameSite: isDeployed ? "none" : "lax",
  partitioned: isDeployed,
  path: "/",
  maxAge: 365 * 24 * 60 * 60 * 1000,
};

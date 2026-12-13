import { isAxiosError } from "@hirelens/api-client/axios-helpers";
import {
  activeSessionConflictSchema,
  type LoginResponse,
  type OtpVerificationResponse,
} from "@hirelens/contracts/rest-auth";
import { apiClient } from "@/api/client/api-client";
import type { ForgotPasswordFormData } from "@/schemas/forgot-password-forgot-password-schema";
import type { NewPasswordFormData } from "@/schemas/new-password-new-password-schema";
import type { SignInFormData } from "@/schemas/sign-in-sign-in-schema";
import type { AuthResponse, ForgotPasswordResponse } from "@/types/auth";

export interface NewPasswordResponse {
  message: string;
}

export interface OTPVerificationData {
  email: string;
  otp: string;
}

export interface ResendOTPData {
  email: string;
}

export interface ResendOTPResponse {
  message: string;
}

/** New email: the account was created and a 4-digit code was emailed. */
export interface NewAccountResult {
  newAccount: true;
  email: string;
}

export interface SessionConflictResult {
  conflict: true;
  pendingSessionToken: string;
  otpRequired: boolean;
  reason: "active_session" | "new_device";
}

const postSignIn = async (
  url: string,
  body: Record<string, string>
): Promise<LoginResponse | SessionConflictResult | NewAccountResult> => {
  try {
    const response = await apiClient.post<LoginResponse>(url, body, {
      headers: { "Content-Type": "application/json" },
      maxBodyLength: Number.POSITIVE_INFINITY,
    });
    const data = response.data.data as unknown as
      | { otp_required?: boolean; email?: string }
      | undefined;
    if (data?.otp_required && data.email) {
      return { newAccount: true, email: data.email };
    }

    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 409) {
      const parsed = activeSessionConflictSchema.safeParse(error.response.data);
      if (parsed.success) {
        return {
          conflict: true,
          pendingSessionToken: parsed.data.data.pending_session_token,
          otpRequired: parsed.data.data.otp_required,
          reason: parsed.data.data.reason,
        };
      }
    }
    throw error;
  }
};

export const signInApi = (
  formData: SignInFormData
): Promise<LoginResponse | SessionConflictResult | NewAccountResult> =>
  postSignIn("/auth/login", {
    email: formData.email,
    password: formData.password,
  });

/** Signs in (or creates an account) with a Google OAuth access token. */
export const googleSignInApi = (
  accessToken: string
): Promise<LoginResponse | SessionConflictResult | NewAccountResult> =>
  postSignIn("/auth/google", { access_token: accessToken });

export const requestSessionSwitchOtpApi = async (
  pendingSessionToken: string
): Promise<void> => {
  await apiClient.post(
    "/auth/session-switch/otp",
    { pending_session_token: pendingSessionToken },
    { headers: { "Content-Type": "application/json" } }
  );
};

export const confirmSignInApi = async (
  pendingSessionToken: string,
  otp?: string
): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(
    "/auth/confirm-login",
    otp
      ? { pending_session_token: pendingSessionToken, otp }
      : { pending_session_token: pendingSessionToken },
    {
      headers: { "Content-Type": "application/json" },
      maxBodyLength: Number.POSITIVE_INFINITY,
    }
  );

  return response.data;
};

export const handleSignInSuccess = (response: AuthResponse) => {
  const { access_token, refresh_token } = response.data;

  return { access_token, refresh_token };
};

export const verifyOTPApi = async (
  data: OTPVerificationData,
  isForgotPassword: boolean
): Promise<OtpVerificationResponse> => {
  const response = await apiClient.post<OtpVerificationResponse>(
    `/auth/otp-verification?isForgotPassword=${isForgotPassword}`,
    data,
    {
      headers: { "Content-Type": "application/json" },
    }
  );

  return response.data;
};

export const resendOTPApi = async (
  data: ResendOTPData,
  isForgotPassword = false
): Promise<ResendOTPResponse> => {
  const response = await apiClient.post<ResendOTPResponse>(
    `/auth/resend-otp?isForgotPassword=${isForgotPassword}`,
    data,
    {
      headers: { "Content-Type": "application/json" },
    }
  );

  return response.data;
};

export const handleOTPSuccess = (response: OtpVerificationResponse) => {
  const { access_token, refresh_token } = response.data;

  return { access_token, refresh_token };
};

export const forgotPasswordApi = async (
  formData: ForgotPasswordFormData
): Promise<ForgotPasswordResponse> => {
  const response = await apiClient.post<ForgotPasswordResponse>(
    "/auth/forgot-token",
    formData,
    {
      headers: { "Content-Type": "application/json" },
    }
  );

  return response.data;
};

export const resetPasswordApi = async (
  formData: NewPasswordFormData,
  email: string
): Promise<NewPasswordResponse> => {
  const data = {
    password: formData.password,
    cpassword: formData.confirmPassword,
  };

  const response = await apiClient.post<NewPasswordResponse>(
    `/auth/reset-password?email=${email}`,
    data,
    {
      headers: { "Content-Type": "application/json" },
    }
  );

  return response.data;
};

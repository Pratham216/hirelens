import type { AuthTokenPair } from "@hirelens/contracts/auth";

export interface AuthResponse {
  data: AuthTokenPair;
}

export interface SignUpResponse {
  message: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface OTPLocationState {
  email?: string;
  isForgotPassword?: boolean;
  /** Came from a first sign-in with a new email. */
  isNewAccount?: boolean;
}

export type ExternalServiceName = string;

export interface ExternalServiceSnapshot {
  name: ExternalServiceName;
  configured: boolean;
  breaker: string;
  consecutiveFailures: number;
  lastError: string | null;
}

export interface ExternalRequestOptions {
  operation: string;

  timeoutMs?: number;
  maxAttempts?: number;
  retryBaseDelayMs?: number;
  useBreaker?: boolean;
  retryable?: (error: unknown) => boolean;
}

export interface ExternalServiceConfig {
  timeoutMs: number;
  maxAttempts: number;
  retryBaseDelayMs: number;
  failureThreshold: number;
  resetTimeoutMs: number;
  stubInLocal: boolean;
}

export interface IExternalService {
  readonly name: ExternalServiceName;
  isConfigured(): boolean;
  getStatus(): ExternalServiceSnapshot;
}

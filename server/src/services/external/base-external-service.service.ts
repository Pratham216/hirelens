import type {
  ExternalRequestOptions,
  ExternalServiceConfig,
  ExternalServiceSnapshot,
  IExternalService,
} from "./external-service.types";

const DEFAULT_EXTERNAL_CONFIG: ExternalServiceConfig = {
  timeoutMs: 30_000,
  maxAttempts: 3,
  retryBaseDelayMs: 300,
  failureThreshold: 5,
  resetTimeoutMs: 30_000,
  stubInLocal: false,
};

export abstract class BaseExternalService implements IExternalService {
  readonly name: string;
  protected readonly config: ExternalServiceConfig;

  constructor(name: string, config: Partial<ExternalServiceConfig> = {}) {
    this.name = name;
    this.config = { ...DEFAULT_EXTERNAL_CONFIG, ...config };
  }

  abstract isConfigured(): boolean;

  getStatus(): ExternalServiceSnapshot {
    return {
      name: this.name,
      configured: this.isConfigured(),
      breaker: "closed",
      consecutiveFailures: 0,
      lastError: null,
    };
  }

  protected run<T>(
    _options: ExternalRequestOptions,
    operation: (signal: AbortSignal, attempt: number) => Promise<T>
  ): Promise<T> {
    return operation(new AbortController().signal, 1);
  }
}

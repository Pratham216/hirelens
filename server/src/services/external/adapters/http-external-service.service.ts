import axios from "axios";
import { logVendorCall } from "../../../utils/request-verbose.util";
import { BaseExternalService } from "../base-external-service.service";
import type { ExternalRequestOptions } from "../external-service.types";

export abstract class HttpExternalService extends BaseExternalService {
  protected abstract getHeaders(): Record<string, string>;

  protected override async run<T>(
    options: ExternalRequestOptions,
    operation: (signal: AbortSignal, attempt: number) => Promise<T>
  ): Promise<T> {
    const start = Date.now();
    let status = "error";
    try {
      const value = await super.run(options, operation);
      status = "ok";
      return value;
    } finally {
      logVendorCall({
        vendor: this.name,
        operation: options.operation,
        durationMs: Date.now() - start,
        status,
      });
    }
  }

  protected post<T>(
    url: string,
    body: unknown,
    options: ExternalRequestOptions
  ): Promise<T> {
    const timeoutMs = options.timeoutMs ?? this.config.timeoutMs;
    return this.run<T>(options, async (signal) => {
      const response = await axios.post<T>(url, body, {
        headers: this.getHeaders(),
        ...(timeoutMs > 0 ? { timeout: timeoutMs } : {}),
        signal,
      });
      return response.data;
    });
  }

  protected linkSignal(
    external: AbortSignal | undefined,
    internal: AbortSignal
  ): AbortSignal {
    if (!external) {
      return internal;
    }
    if (external.aborted) {
      return external;
    }
    const controller = new AbortController();
    const onAbort = () => controller.abort();
    external.addEventListener("abort", onAbort, { once: true });
    internal.addEventListener("abort", onAbort, { once: true });
    return controller.signal;
  }
}

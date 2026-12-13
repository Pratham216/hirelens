import { analytics, captureError as reportError } from "@/services/analytics";
export function useAnalytics() {
  return { analytics, captureError: reportError };
}
export const captureError = reportError;

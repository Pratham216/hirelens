const INITIAL_CV_ANALYSIS_MARKER = "Initial CV analysis completed";

export function isCvProcessingSummaryReady(summary: unknown): boolean {
  if (!Array.isArray(summary) || summary.length === 0) {
    return false;
  }

  const first = summary[0];
  if (first == null) {
    return false;
  }

  return !String(first).includes(INITIAL_CV_ANALYSIS_MARKER);
}

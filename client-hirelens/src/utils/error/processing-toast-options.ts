export function processingCompleteToastId(jobId: string): string {
  return `processing-complete-${jobId}`;
}

export const PROCESSING_TOAST_OPTIONS = {
  duration: Number.POSITIVE_INFINITY,
  position: "top-right" as const,
  className: "max-w-md !bg-transparent !p-0 !shadow-none",
  style: {
    maxWidth: "28rem",
    background: "transparent",
    boxShadow: "none",
    padding: 0,
    overflow: "hidden",
  },
};

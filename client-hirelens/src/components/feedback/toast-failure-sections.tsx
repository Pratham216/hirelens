import type React from "react";
import { SecondaryButton } from "@/components/primitives/secondary-button";

export const MixedFailureSection: React.FC<{
  failedCount: number;
  onRetryFailed?: () => void;
}> = ({ failedCount, onRetryFailed }) => (
  <div className="relative z-10 mt-2 flex items-center justify-between rounded-md border border-danger-500 bg-danger-500/10 p-2">
    <span className="font-medium text-danger-600 text-xs">
      ❌ {failedCount} resume{failedCount === 1 ? "" : "s"} failed to grade
    </span>
    {onRetryFailed && (
      <DangerRetryButton onRetry={onRetryFailed} size="sm">
        Retry
      </DangerRetryButton>
    )}
  </div>
);

function DangerRetryButton({
  onRetry,
  children,
}: {
  onRetry: () => void;
  size?: "sm" | "md";
  children: React.ReactNode;
}) {
  return (
    <SecondaryButton
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onRetry();
      }}
      tone="danger-outline"
      type="button"
    >
      {children}
    </SecondaryButton>
  );
}

export const PureFailureSection: React.FC<{
  onRetryFailed: () => void;
}> = ({ onRetryFailed }) => (
  <div className="relative z-10 mt-2 flex justify-end">
    <DangerRetryButton onRetry={onRetryFailed} size="md">
      Retry Failed Resumes
    </DangerRetryButton>
  </div>
);

import type { ReactNode } from "react";
import { ModalFrame } from "@/components/primitives/modal-frame";
import { SecondaryButton } from "@/components/primitives/secondary-button";
import { EmptyState, ErrorState } from "@/components/primitives/ui-kit";

export interface CandidateProfileStatusDrawerProps {
  status: "error" | "empty";
  onClose: () => void;
  profileError?: Error | null;
  refetchProfile?: () => Promise<unknown>;
  titleOverride?: string;
}

function resolveTitle(
  status: CandidateProfileStatusDrawerProps["status"],
  titleOverride?: string
): string {
  if (titleOverride) {
    return titleOverride;
  }
  if (status === "error") {
    return "Error loading candidate profile";
  }
  return "Candidate profile not available";
}

function resolveDescription(
  status: CandidateProfileStatusDrawerProps["status"]
): string {
  if (status === "error") {
    return "The candidate profile could not be loaded";
  }
  return "There is no profile to show for this candidate";
}

export function CandidateProfileStatusDrawer({
  status,
  onClose,
  profileError,
  refetchProfile,
  titleOverride,
}: CandidateProfileStatusDrawerProps) {
  const title = resolveTitle(status, titleOverride);
  const description = resolveDescription(status);

  let body: ReactNode;
  if (status === "error") {
    body = (
      <ErrorState
        error={profileError?.message || "An unexpected error occurred"}
        onRetry={
          refetchProfile
            ? () => {
                refetchProfile();
              }
            : undefined
        }
        title={title}
      />
    );
  } else {
    body = (
      <EmptyState
        action={<SecondaryButton onClick={onClose}>Close</SecondaryButton>}
        description="Try selecting another candidate."
        title={title}
      />
    );
  }

  return (
    <ModalFrame
      description={description}
      drawer
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      open
      title={title}
    >
      <div className="flex h-full flex-col items-center justify-center p-8">
        {body}
      </div>
    </ModalFrame>
  );
}

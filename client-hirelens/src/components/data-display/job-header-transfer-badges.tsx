import { StatusBadge } from "@/components/primitives/ui-kit";
import { useUserData } from "@/hooks/query/use-user";
import type { JobDetails } from "@/types/job";
import {
  getTransferBadgeVisibility,
  getTransferredNames,
  resolveUserId,
} from "@/utils/format/names";

export function JobHeaderTransferBadges({
  jobDetails,
  isClient,
}: {
  jobDetails: JobDetails | null;
  isClient: boolean;
}) {
  const userQuery = useUserData();

  if (isClient || !jobDetails) {
    return null;
  }

  const { showTransferredTo, showTransferredBy } = getTransferBadgeVisibility(
    jobDetails.transferredTo,
    jobDetails.transferredBy,
    {
      id: resolveUserId(userQuery.data),
      email: userQuery.data?.email,
      name: userQuery.data?.name,
    }
  );

  return (
    <>
      {showTransferredTo ? (
        <div className="mt-2">
          <StatusBadge tone="brand">
            Transferred to: {getTransferredNames(jobDetails)}
          </StatusBadge>
        </div>
      ) : null}
      {showTransferredBy && jobDetails.transferredBy ? (
        <div className="mt-2">
          <StatusBadge tone="brand">
            Transferred by: {jobDetails.transferredBy.name}
          </StatusBadge>
        </div>
      ) : null}
    </>
  );
}

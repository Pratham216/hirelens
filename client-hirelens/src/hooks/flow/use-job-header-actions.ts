import { useDuplicateJobNavigation } from "@/hooks/flow/use-duplicate-job-navigation";
import { useUserData } from "@/hooks/query/use-user";
import type { JobDetails } from "@/types/job";
import { resolveHeaderOrganizationName } from "@/utils/map/job-adapters";
export function useJobHeaderActions({
  jobDetails,
}: {
  jobId?: string;
  jobDetails: JobDetails | null;
}) {
  const userQuery = useUserData();
  const duplicateJob = useDuplicateJobNavigation();

  const organizationName = resolveHeaderOrganizationName(
    jobDetails,
    userQuery.data
  );


  const handleDuplicateJob = () => {
    if (!jobDetails) {
      return;
    }

    duplicateJob(jobDetails);
  };

  return { organizationName, handleDuplicateJob };
}

import type React from "react";
import { useState } from "react";
import { JobPreviewModal } from "@/components/overlays/job-preview-modal";
import { USER_ROLES } from "@/constants/user-roles";
import { useGuardJobCreation } from "@/hooks/nav/job-posting-limit-gate";
import { useUserData } from "@/hooks/query/use-user";
import { paths } from "@/routes/route-paths";
import type { MappedJob } from "@/types/job";
import { buildAgencySlug } from "@/utils/nav/slugs";
import {
  getAgencyJobDetailsPath,
  resolveClientPortalSlugs,
} from "@/utils/storage/keys";
import type { ClientJobsInfiniteState } from "./infinite-jobs-loader";
import { renderJobsContent } from "./jobs-table-content";

export interface JobsTableContainerProps {
  jobs: MappedJob[];
  total: number;
  pageCount: number;
  page: number;
  pageSize: number;
  agencySlug?: string;
  companySlug?: string;
  onOpenJob?: (path: string) => void;
  onRowClickJob?: (path: string) => void;
  onPostJob?: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  infiniteState?: ClientJobsInfiniteState;
}

export const JobsTableContainer: React.FC<JobsTableContainerProps> = ({
  jobs,
  total,
  pageCount,
  page,
  pageSize,
  agencySlug: urlAgencySlug,
  companySlug: urlCompanySlug,
  onOpenJob,
  onRowClickJob,
  onPostJob,
  onPageChange,
  onPageSizeChange,
  infiniteState,
}: JobsTableContainerProps) => {
  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const guardJobCreation = useGuardJobCreation();
  const userQuery = useUserData();
  const isClient = userQuery.data?.role === USER_ROLES.CLIENT;

  const handlePreviewClick = (jobId: string) => {
    setSelectedJobId(jobId);
    setPopupVisible(true);
  };

  const handleOpenJob = (jobPreview: string) => {
    const portal = resolveClientPortalSlugs({
      urlAgencySlug,
      urlCompanySlug,
      clientProfileName: userQuery.data?.clientProfileName,
      clientCompanySlug: userQuery.data?.clientCompanySlug,
      clientAgencySlug: userQuery.data?.clientAgencySlug,
      buildSlug: buildAgencySlug,
    });
    if (portal) {
      const detailsPath = getAgencyJobDetailsPath(
        portal.agencySlug,
        portal.companySlug,
        jobPreview
      );
      if (detailsPath) {
        onOpenJob?.(`${detailsPath}?page=0`);
        return;
      }
    }
    onOpenJob?.(paths.jobDetailPage(jobPreview));
  };

  const handleRowClick = (jobPreview: string) => {
    onRowClickJob?.(paths.jobDetailPage(jobPreview));
  };

  const handleEmptyPostJob = () => {
    guardJobCreation(() => {
      onPostJob?.();
    });
  };

  return (
    <div className="mt-4">
      {renderJobsContent({
        total,
        isClient,
        jobs,
        infiniteState,
        page,
        pageCount,
        pageSize,
        onPageChange,
        onPageSizeChange,
        onOpenJob: handleOpenJob,
        onPreviewClick: handlePreviewClick,
        onRowClick: handleRowClick,
        onEmptyPostJob: handleEmptyPostJob,
      })}
      <JobPreviewModal
        isVisible={popupVisible}
        jobId={selectedJobId}
        onClose={() => setPopupVisible(false)}
      />
    </div>
  );
};

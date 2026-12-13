import { Briefcase } from "lucide-react";
import type React from "react";
import { LinkButton } from "@/components/primitives/link-button";
import { TablePaginationBar } from "@/components/primitives/ui-kit";
import type { MappedJob } from "@/types/job";
import { ClientJobCard } from "./client-job-card";
import {
  type ClientJobsInfiniteState,
  InfiniteJobsLoader,
} from "./infinite-jobs-loader";
import { JobsList } from "./jobs-list";

interface ClientJobCardsProps {
  jobs: MappedJob[];
  onOpen: (jobPreview: string) => void;
}

const ClientJobCards: React.FC<ClientJobCardsProps> = ({ jobs, onOpen }) => {
  if (jobs.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="text-fg-muted text-xl">No jobs found.</p>
      </div>
    );
  }

  return (
    <div className="mb-2 grid grid-cols-1 gap-5 pb-8 md:grid-cols-2 xl:grid-cols-3">
      {jobs.map((job) => (
        <ClientJobCard job={job} key={job.id} onOpen={onOpen} />
      ))}
    </div>
  );
};

export function renderJobsContent(params: {
  total: number;
  isClient: boolean;
  jobs: MappedJob[];
  infiniteState?: ClientJobsInfiniteState;
  page: number;
  pageCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onOpenJob: (jobPreview: string) => void;
  onPreviewClick: (jobId: string) => void;
  onRowClick: (jobPreview: string) => void;
  onEmptyPostJob: () => void;
}): React.ReactNode {
  const {
    total,
    isClient,
    jobs,
    infiniteState,
    page,
    pageCount,
    pageSize,
    onPageChange,
    onPageSizeChange,
    onOpenJob,
    onPreviewClick,
    onRowClick,
    onEmptyPostJob,
  } = params;

  if (total > 0) {
    if (isClient) {
      return infiniteState ? (
        <>
          <ClientJobCards jobs={jobs} onOpen={onOpenJob} />
          <InfiniteJobsLoader
            hasNextPage={infiniteState.hasNextPage}
            isFetchingNextPage={infiniteState.isFetchingNextPage}
            loaded={jobs.length}
            onLoadMore={infiniteState.onLoadMore}
            total={total}
          />
        </>
      ) : (
        <>
          <ClientJobCards jobs={jobs} onOpen={onOpenJob} />
          <TablePaginationBar
            limit={pageSize}
            onLimitChange={onPageSizeChange}
            onPageChange={onPageChange}
            page={page}
            total={total}
            totalPages={pageCount}
          />
        </>
      );
    }
    return (
      <>
        <JobsList jobs={jobs} onOpen={onRowClick} onPreview={onPreviewClick} />
        <div className="mt-4 rounded-2xl border border-border bg-white">
          <TablePaginationBar
            limit={pageSize}
            onLimitChange={onPageSizeChange}
            onPageChange={onPageChange}
            page={page}
            total={total}
            totalPages={pageCount}
          />
        </div>
      </>
    );
  }

  if (isClient) {
    return (
      <div className="flex h-64 items-center justify-center">
        <p className="ml-4 text-fg-muted text-xl">No jobs found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border border-dashed bg-white px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <Briefcase aria-hidden="true" className="h-7 w-7" />
      </span>
      <p className="font-semibold text-fg text-lg">No jobs match</p>
      <p className="max-w-sm text-fg-muted text-sm">
        Try a different search or filter, or post a new job to start receiving
        resumes.
      </p>
      <LinkButton emphasis="subtle" onClick={onEmptyPostJob}>
        Post a job
      </LinkButton>
    </div>
  );
}

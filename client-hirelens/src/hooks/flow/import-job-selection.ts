import { useCallback, useMemo, useState } from "react";
import type { JobForImport } from "@/types/job-more-details";

export function useImportJobSelection(
  jobs: JobForImport[],
  loadedJobs: JobForImport[],
  open: boolean
) {
  const [selectedJobIds, setSelectedJobIds] = useState<string[]>([]);

  const prunedSelectedJobIds = useMemo(() => {
    if (!open) {
      return selectedJobIds;
    }
    const visibleIds = new Set(jobs.map((job) => job._id));
    if (selectedJobIds.every((id) => visibleIds.has(id))) {
      return selectedJobIds;
    }
    return selectedJobIds.filter((id) => visibleIds.has(id));
  }, [jobs, open, selectedJobIds]);

  const selectedJobTitle = useMemo(() => {
    if (selectedJobIds.length === 1) {
      const singleJob = loadedJobs.find((job) => job._id === selectedJobIds[0]);
      return singleJob?.job_title || "";
    }
    if (selectedJobIds.length > 1) {
      return `${selectedJobIds.length} selected jobs`;
    }
    return "";
  }, [selectedJobIds, loadedJobs]);

  const handleJobSelect = useCallback((jobId: string) => {
    setSelectedJobIds((prev) =>
      prev.includes(jobId)
        ? prev.filter((id) => id !== jobId)
        : [...prev, jobId]
    );
  }, []);

  const resetSelection = useCallback(() => {
    setSelectedJobIds([]);
  }, []);

  return {
    selectedJobIds: prunedSelectedJobIds,
    setSelectedJobIds,
    selectedJobTitle,
    handleJobSelect,
    resetSelection,
  };
}

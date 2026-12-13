import { useCallback, useState } from "react";
import { downloadCandidateReportWithFallback } from "@/services/candidate-profile/download-report-with-fallback";
import type { CandidateData } from "@/types/candidate-profile";

interface UseCandidateDownloadReportParams {
  candidateData: CandidateData;
}

export function useCandidateDownloadReport({
  candidateData,
}: UseCandidateDownloadReportParams) {
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);

  const handleDownloadReport = useCallback(async () => {
    if (isDownloadingReport) {
      return;
    }
    setIsDownloadingReport(true);
    await downloadCandidateReportWithFallback(candidateData).then(
      () => {
        setIsDownloadingReport(false);
      },
      (error) => {
        setIsDownloadingReport(false);
        throw error;
      }
    );
  }, [candidateData, isDownloadingReport]);

  return { isDownloadingReport, handleDownloadReport };
}

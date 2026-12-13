import { useMutation } from "@tanstack/react-query";
import { captureError } from "@/services/analytics";
import { exportCandidatesCsv } from "@/services/dashboard/export-candidates-csv.service";

import { notify } from "@/services/notify";
import type { ExportCandidatesCsvBody } from "@/types/dashboard";
import { downloadBlob } from "@/utils/file/download";
export interface ExportCandidatesCsvVariables {
  jobId: string;
  body: ExportCandidatesCsvBody;
  fileName: string;
  successMessage: string;
}

export function useExportCandidatesCsvMutation() {
  return useMutation({
    mutationFn: async ({
      jobId,
      body,
    }: ExportCandidatesCsvVariables): Promise<Blob> =>
      exportCandidatesCsv(jobId, body),
    onSuccess: (blob, variables) => {
      downloadBlob(blob, variables.fileName);
      notify.success(variables.successMessage);
    },
    onError: (error) => {
      captureError(error, { message: "Failed to export candidates CSV" });
    },
  });
}

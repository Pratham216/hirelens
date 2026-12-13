import { buildCandidateReportFilename } from "@/pdf/candidate-profile/pdf-download.util";
import {
  logPdfGenerationError,
  validatePdfGenerationInputs,
} from "@/pdf/candidate-profile/pdf-generation-validation.util";
import { getResumePdfBlob } from "@/pdf/candidate-profile/resume-fetch.util";
import { captureError } from "@/services/analytics";
import type { CandidateData } from "@/types/candidate-profile";
import { downloadBlob } from "@/utils/file/download";

async function fetchResumeBlobSafely(
  candidateData: CandidateData
): Promise<Blob | null> {
  if (!candidateData?.resume) {
    return null;
  }

  return await getResumePdfBlob(candidateData.resume).then(
    (blob) => blob,
    (fetchError) => {
      captureError(fetchError, { message: "Failed to fetch/convert resume:" });
      return null;
    }
  );
}

async function combineReportAndResume(
  reportCardBlob: Blob,
  resumeBlob: Blob | null
): Promise<Blob> {
  if (resumeBlob) {
    const { combinePDFs } = await import(
      "@/pdf/candidate-profile/combine-pdfs.util"
    );
    return await combinePDFs(reportCardBlob, resumeBlob);
  }

  return reportCardBlob;
}

export const downloadCandidateReport = async (
  candidateData: CandidateData
) => {
  const validationError = validatePdfGenerationInputs(candidateData);
  if (validationError) {
    logPdfGenerationError(new Error(validationError), candidateData);
    return;
  }

  const { generateReportCardBlob } = await import(
    "@/pdf/candidate-profile/generate-report-card-blob.util"
  );
  const reportCardBlob = await generateReportCardBlob(
    candidateData
  );

  const resumeBlob = await fetchResumeBlobSafely(candidateData);
  const combinedPdfBlob = await combineReportAndResume(
    reportCardBlob,
    resumeBlob
  );

  const filename = buildCandidateReportFilename(candidateData);
  downloadBlob(combinedPdfBlob, filename);
};

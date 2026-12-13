import { pdf } from "@react-pdf/renderer";
import CandidatePDFDocument from "@/pdf/candidate-profile/candidate-pdf-document";
import type { CandidateData } from "@/types/candidate-profile";

export async function generateReportCardBlob(
  candidateData: CandidateData
): Promise<Blob> {
  const reportCardDoc = (
    <CandidatePDFDocument
      candidateData={candidateData}
      resumeContent="INTERACTIVE_PDF_MODE"
    />
  );

  const reportCardBlob = await pdf(reportCardDoc).toBlob();
  return reportCardBlob;
}

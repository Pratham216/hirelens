import type { CandidateData } from "@/types/candidate-profile";

export async function downloadCandidateReport(
  candidateData: CandidateData
): Promise<void> {
  const { downloadCandidateReport: download } = await import(
    "@/pdf/candidate-profile/interactive-pdf-service"
  );
  return download(
    candidateData
  );
}

export async function convertDocxToPdf(docxUrl: string): Promise<Blob> {
  const { convertDocxToPdf: convert } = await import(
    "@/pdf/candidate-profile/resume-fetch.util"
  );
  return convert(docxUrl);
}

export async function fetchPdfViaBackend(pdfUrl: string): Promise<Blob> {
  const { fetchPdfViaBackend: fetchPdf } = await import(
    "@/pdf/candidate-profile/resume-fetch.util"
  );
  return fetchPdf(pdfUrl);
}

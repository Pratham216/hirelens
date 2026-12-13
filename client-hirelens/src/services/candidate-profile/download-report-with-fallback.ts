import { downloadCandidateReport } from "@/pdf/candidate-profile/lazy-pdf-api";
import { captureError } from "@/services/analytics";
import { downloadCandidateResume } from "@/services/candidate-profile/download-candidate-resume";
import type { CandidateData } from "@/types/candidate-profile";

function getThrowableMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isCorsOrFetchErrorMessage(message: string): boolean {
  return message.includes("CORS") || message.includes("fetch");
}

export async function downloadCandidateReportWithFallback(
  candidateData: CandidateData
): Promise<void> {
  const downloadReportOnce = () =>
    downloadCandidateReport(candidateData);
  const downloadResumeSilently = () =>
    downloadCandidateResume(candidateData).then(
      () => undefined,
      () => undefined
    );
  const downloadResumeCaptured = () =>
    downloadCandidateResume(candidateData).then(
      () => undefined,
      (resumeError) => {
        captureError(resumeError, { message: "Failed to download resume:" });
      }
    );

  await downloadReportOnce().then(
    () => undefined,
    async (error: unknown) => {
      const errorMessage = getThrowableMessage(error);

      if (!isCorsOrFetchErrorMessage(errorMessage)) {
        await downloadResumeSilently();
        return;
      }

      await downloadReportOnce().then(
        () => undefined,
        () => downloadResumeCaptured()
      );
    }
  );
}

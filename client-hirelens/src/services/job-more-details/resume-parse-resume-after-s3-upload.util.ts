import {
  CANCELLED_PARSE_RESPONSE,
  handleParsingError,
  startAsyncParsing,
  waitForParseCompletion,
} from "@/services/job-more-details/parse-resume-from-s3-url.util";
import type { ResumeServiceContext } from "@/services/job-more-details/resume-resume-service-context.type";
import type { UploadCvResponse } from "@/types/job";

export async function parseResumeAfterS3Upload(
  ctx: ResumeServiceContext,
  options: {
    file: File;
    s3Url: string;
    parserFlow?: "whitetable" | "pratham";
  }
): Promise<{
  parseResponse: UploadCvResponse;
  fileAbort: AbortController;
}> {
  const { file, s3Url, parserFlow } = options;

  const existingFileAbort = ctx.fileParseAbortControllers.get(file.name);
  existingFileAbort?.abort();
  const fileAbort = new AbortController();
  ctx.fileParseAbortControllers.set(file.name, fileAbort);

  const onBatchAbort = () => fileAbort.abort();
  ctx.abortController?.signal.addEventListener("abort", onBatchAbort, {
    once: true,
  });

  const cleanupParseListeners = () => {
    ctx.abortController?.signal.removeEventListener("abort", onBatchAbort);
    ctx.fileParseAbortControllers.delete(file.name);
    const activeProcessId = ctx.fileParseProcessIds.get(file.name);
    if (activeProcessId) {
      ctx.activeProcessIds.delete(activeProcessId);
      ctx.fileParseProcessIds.delete(file.name);
    }
  };

  const startedProcessId = await startAsyncParsing(s3Url, parserFlow).then(
    (resolved) => resolved,
    (error) => {
      if (fileAbort.signal.aborted) {
        return CANCELLED_PARSE_RESPONSE;
      }
      return handleParsingError(error);
    }
  );
  if (typeof startedProcessId !== "string") {
    if (startedProcessId === CANCELLED_PARSE_RESPONSE) {
      return { parseResponse: CANCELLED_PARSE_RESPONSE, fileAbort };
    }
    if (startedProcessId === null) {
      return {
        parseResponse: handleParsingError(
          new Error("Failed to start resume parsing")
        ),
        fileAbort,
      };
    }
    return { parseResponse: startedProcessId, fileAbort };
  }
  const processId = startedProcessId;
  ctx.fileParseProcessIds.set(file.name, processId);
  ctx.activeProcessIds.add(processId);
  const parseResponse = await waitForParseCompletion(
    processId,
    s3Url,
    fileAbort.signal
  );
  cleanupParseListeners();
  return { parseResponse, fileAbort };
}

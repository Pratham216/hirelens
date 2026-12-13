export interface ResumeServiceContext {
  readonly jobId: string;
  silentMode: boolean;
  abortController: AbortController | null;
  readonly fileParseAbortControllers: Map<string, AbortController>;
  readonly fileParseProcessIds: Map<string, string>;
  readonly fileParseCancelReasons: Map<string, string>;
  readonly activeProcessIds: Set<string>;
}

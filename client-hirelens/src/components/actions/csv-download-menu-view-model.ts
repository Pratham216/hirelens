import { HIRING_STAGES } from "@hirelens/contracts/hiring-stages";
import type { AllFilters } from "@/types/candidate";
import type { ExportCandidatesCsvBody } from "@/types/dashboard";

export function buildExportBody(
  stageParam?: string,
  filters?: AllFilters,
  ids?: string[]
): ExportCandidatesCsvBody {
  const body: ExportCandidatesCsvBody = {};
  if (stageParam) {
    body.stage = stageParam;
  }
  if (filters) {
    body.filters = filters;
  }
  if (ids && ids.length > 0) {
    body.ids = ids;
  }
  return body;
}

export function getStageLabel(stageParam?: string): string {
  return stageParam && stageParam !== "all"
    ? stageParam.toLowerCase()
    : "all candidates";
}

export interface StageCounts {
  all: number;
  shortlisted: number;
  didNotPick: number;
  rejected: number;
  quit: number;
}

export function getStageCount(
  stageParam: string | undefined,
  providedCounts: StageCounts | undefined,
  selectedCandidateIds: string[] | undefined,
  hasSelections: boolean
): number | undefined {
  if (hasSelections) {
    return selectedCandidateIds?.length ?? 0;
  }
  if (!providedCounts) {
    return undefined;
  }
  if (!stageParam || stageParam.toLowerCase() === "all") {
    return providedCounts.all;
  }
  if (stageParam === HIRING_STAGES.SHORTLISTED) {
    return providedCounts.shortlisted;
  }
  if (stageParam === HIRING_STAGES.DID_NOT_PICK) {
    return providedCounts.didNotPick;
  }
  if (
    stageParam === HIRING_STAGES.REJECTED ||
    stageParam === HIRING_STAGES.RESUME_REJECT ||
    stageParam === HIRING_STAGES.SCREENING_REJECT ||
    stageParam === HIRING_STAGES.CALL_REJECT
  ) {
    return providedCounts.rejected;
  }
  if (stageParam === HIRING_STAGES.QUIT) {
    return providedCounts.quit;
  }
  return providedCounts.all;
}

export async function getExportErrorMessage(error: unknown): Promise<string> {
  const fallback = "Failed to export CSV";
  try {
    const data = (error as { response?: { data?: unknown } })?.response?.data;
    if (data instanceof Blob) {
      const parsed = JSON.parse(await data.text()) as {
        message?: string;
        error?: string;
      };
      return parsed.message || parsed.error || fallback;
    }
    const typed = data as { message?: string; error?: string } | undefined;
    return typed?.message || typed?.error || fallback;
  } catch {
    return fallback;
  }
}

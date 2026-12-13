import type { FabricatedResumeParseLike } from "../types/fabricated-resume-parse.type";
import { getBrokenTimelineDiagnostics } from "./get-broken-timeline-diagnostics.util";
import { getFabricatedResumeDiagnostics } from "./get-fabricated-resume-diagnostics.util";
import type {
  ContactDiagnostics,
  ParsedResumeLike,
} from "./get-vision-contact-diagnostics.util";
import { getContactDiagnostics } from "./get-vision-contact-diagnostics.util";
import type { VisionTrigger } from "./get-vision-trigger-diagnostics.util";
import {
  buildCandidateTriggers,
  buildTriggerSummaries,
  partitionTriggersByEligibility,
} from "./get-vision-trigger-diagnostics.util";

export interface VisionRetryDiagnostics {
  shouldRetry: boolean;
  triggers: VisionTrigger[];
  triggerSummaries: string[];
  skippedTriggers: VisionTrigger[];
  stage: "after_text_parse" | "after_vision_parse";
  contact: ContactDiagnostics;
  timelines: ReturnType<typeof getBrokenTimelineDiagnostics>;
  fabricated: ReturnType<typeof getFabricatedResumeDiagnostics>;
  rawTextChars: number;
}

export interface VisionRetryDiagnosticsOptions {
  checkFabricatedParse?: boolean;
}

export function getVisionRetryDiagnostics(
  result: ParsedResumeLike,
  rawText: string | null | undefined,
  stage: VisionRetryDiagnostics["stage"] = "after_text_parse",
  options?: VisionRetryDiagnosticsOptions
): VisionRetryDiagnostics {
  const contact = getContactDiagnostics(result);
  const timelines = getBrokenTimelineDiagnostics(result, rawText);
  const fabricated = getFabricatedResumeDiagnostics(
    result as FabricatedResumeParseLike,
    rawText
  );
  const checkFabricatedParse = options?.checkFabricatedParse === true;
  const candidateTriggers = buildCandidateTriggers({
    checkFabricatedParse,
    fabricated,
    contact,
    timelines,
  });
  const { triggers, skippedTriggers } = partitionTriggersByEligibility(
    candidateTriggers,
    { fabricated, contact, timelines, rawText }
  );
  const triggerSummaries = buildTriggerSummaries(
    triggers,
    contact,
    timelines,
    fabricated
  );
  return {
    shouldRetry: triggers.length > 0,
    triggers,
    triggerSummaries,
    skippedTriggers,
    stage,
    contact,
    timelines,
    fabricated,
    rawTextChars: rawText?.length ?? 0,
  };
}

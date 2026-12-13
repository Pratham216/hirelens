import type { getBrokenTimelineDiagnostics } from "./get-broken-timeline-diagnostics.util";
import type { getFabricatedResumeDiagnostics } from "./get-fabricated-resume-diagnostics.util";
import type { ContactDiagnostics } from "./get-vision-contact-diagnostics.util";
import {
  shouldRetryVisionForContact,
  shouldRetryVisionForFabricated,
  shouldRetryVisionForTimelines,
} from "./should-retry-vision-given-raw-text.util";

export type VisionTrigger =
  | "EXTRACT_FAILED"
  | "SCANNED_PDF"
  | "LAYOUT_SCRAMBLED"
  | "EMPTY_TEXT_FORCED"
  | "TEXT_GPT_FAILED"
  | "QUALITY_CONTACT"
  | "QUALITY_TIMELINES"
  | "QUALITY_FABRICATED"
  | "PRIMARY_VISION";

export type FabricatedDiagnostics = ReturnType<
  typeof getFabricatedResumeDiagnostics
>;
export type TimelineDiagnostics = ReturnType<
  typeof getBrokenTimelineDiagnostics
>;

export interface TriggerEligibilityContext {
  fabricated: FabricatedDiagnostics;
  contact: ContactDiagnostics;
  timelines: TimelineDiagnostics;
  rawText: string | null | undefined;
}

export function buildTriggerSummaries(
  triggers: VisionTrigger[],
  contact: ContactDiagnostics,
  timelines: TimelineDiagnostics,
  fabricated: FabricatedDiagnostics
): string[] {
  const summaries: string[] = [];
  for (const trigger of triggers) {
    if (trigger === "QUALITY_FABRICATED") {
      summaries.push(
        `fabricated profile (${fabricated.fabricatedReasons.join(", ") || "unknown"})`
      );
      continue;
    }
    if (trigger === "QUALITY_CONTACT") {
      const parts: string[] = [];
      if (contact.missingName) {
        parts.push(`name=${contact.badNameReason}`);
      }
      if (contact.badEmail) {
        parts.push(`email=${contact.badEmailReason}`);
      }
      summaries.push(`contact issue (${parts.join(", ")})`);
      continue;
    }
    if (trigger === "QUALITY_TIMELINES") {
      summaries.push(
        `broken timelines (${timelines.brokenReasons.join(", ") || "unknown"})`
      );
    }
  }
  return summaries;
}

export function buildCandidateTriggers(params: {
  checkFabricatedParse: boolean;
  fabricated: FabricatedDiagnostics;
  contact: ContactDiagnostics;
  timelines: TimelineDiagnostics;
}): VisionTrigger[] {
  const { checkFabricatedParse, fabricated, contact, timelines } = params;
  const candidateTriggers: VisionTrigger[] = [];
  if (checkFabricatedParse && fabricated.fabricated) {
    candidateTriggers.push("QUALITY_FABRICATED");
  } else if (contact.missingName || contact.badEmail) {
    candidateTriggers.push("QUALITY_CONTACT");
  }
  if (timelines.broken) {
    candidateTriggers.push("QUALITY_TIMELINES");
  }
  return candidateTriggers;
}

function isTriggerEligible(
  trigger: VisionTrigger,
  context: TriggerEligibilityContext
): boolean {
  if (trigger === "QUALITY_FABRICATED") {
    return shouldRetryVisionForFabricated(context.fabricated, context.rawText);
  }
  if (trigger === "QUALITY_CONTACT") {
    return shouldRetryVisionForContact(context.contact, context.rawText);
  }
  return shouldRetryVisionForTimelines(context.timelines);
}

export function partitionTriggersByEligibility(
  candidateTriggers: VisionTrigger[],
  context: TriggerEligibilityContext
): { triggers: VisionTrigger[]; skippedTriggers: VisionTrigger[] } {
  const triggers: VisionTrigger[] = [];
  const skippedTriggers: VisionTrigger[] = [];
  for (const trigger of candidateTriggers) {
    if (isTriggerEligible(trigger, context)) {
      triggers.push(trigger);
    } else {
      skippedTriggers.push(trigger);
    }
  }
  return { triggers, skippedTriggers };
}

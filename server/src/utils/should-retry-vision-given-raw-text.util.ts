import {
  rawTextHasRecoverableEmail,
  rawTextHasRecoverableName,
  rawTextHasRecoverablePhone,
} from "./extract-contact-signals-from-raw-text.util";
import type { BrokenTimelineDiagnostics } from "./get-broken-timeline-diagnostics.util";
import type { FabricatedResumeDiagnostics } from "./get-fabricated-resume-diagnostics.util";

interface ContactVisionGateInput {
  missingName: boolean;
  badEmail: boolean;
}

export function shouldRetryVisionForContact(
  contact: ContactVisionGateInput,
  rawText: string | null | undefined
): boolean {
  const needsName = contact.missingName && !rawTextHasRecoverableName(rawText);
  const needsEmail = contact.badEmail && !rawTextHasRecoverableEmail(rawText);
  return needsName || needsEmail;
}

export function shouldRetryVisionForFabricated(
  fabricated: FabricatedResumeDiagnostics,
  rawText: string | null | undefined
): boolean {
  if (!fabricated.fabricated) {
    return false;
  }

  const contactRecoverable =
    (fabricated.placeholderEmail && rawTextHasRecoverableEmail(rawText)) ||
    (fabricated.placeholderPhone && rawTextHasRecoverablePhone(rawText));

  if (fabricated.placeholderCompanyOrSchool) {
    return true;
  }

  if (fabricated.placeholderEmail && !rawTextHasRecoverableEmail(rawText)) {
    return true;
  }

  if (fabricated.placeholderPhone && !rawTextHasRecoverablePhone(rawText)) {
    return true;
  }

  return !contactRecoverable;
}

export function shouldRetryVisionForTimelines(
  timelines: BrokenTimelineDiagnostics
): boolean {
  return timelines.broken;
}

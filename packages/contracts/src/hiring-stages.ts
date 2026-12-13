export const LEGACY_HIRING_STAGES = {
  INTERVIEW_Q: "Interview Q",
  CALL_REJECT: "Call Reject",
  CLIENT_PIPELINE: "Client Pipeline",
  CALL_CANDIDATE: "Call Candidate",
  NOT_SHORTLISTED: "Not Shortlisted",
} as const;

export const HIRING_STAGES = {
  SOURCED: "Sourced",
  MAYBE: "Maybe",
  SHORTLISTED: "Shortlisted",
  INTERVIEW: "Interview",
  DID_NOT_PICK: "Did Not Pick",
  RESUME_REJECT: "Resume Reject",
  INTERNAL_INTERVIEW_Q: "Internal Interview Q",
  CLIENT_REVIEW: "Client Review",
  CLIENT_INTERVIEW: "Client Interview",
  HIRED: "Hired",
  OFFER_SENT: "Offer Sent",
  JOINED: "Joined",
  REJECTED: "Rejected",
  SCREENING_REJECT: "Screening Reject",
  QUIT: "Quit",

  INTERVIEW_Q: "Internal Interview Q",

  CALL_REJECT: "Screening Reject",
} as const;

/** The HireLens pipeline, in order. Rejected is a manual HR decision. */
export const HIRING_STAGES_VIEW = [
  HIRING_STAGES.SOURCED,
  HIRING_STAGES.SHORTLISTED,
  HIRING_STAGES.INTERVIEW,
  HIRING_STAGES.HIRED,
  HIRING_STAGES.REJECTED,
] as const;

export const HIRING_STAGES_ARRAY: string[] = [
  "Hiring Stages",
  ...HIRING_STAGES_VIEW,
];

export const QUIT_REASONS = ["Laid Off", "Left", "Not Joined"] as const;

export const REJECTION_REASONS = [
  "Insufficient Experience",
  "Skills Mismatch",
  "Over Qualified",
  "Budget Issue",
  "Notice Period Issue",
  "Communication Issues",
  "Re-Location Issue",
  "Irrelevant Profile",
  "Candidate Withdrew",
  "Other",
] as const;

export const CLIENT_NOT_SHORTLISTED_MARKER = "__client_not_shortlisted__";

export function isClientNotShortlistedRejection(
  rejectReason: unknown
): boolean {
  return (
    Array.isArray(rejectReason) &&
    rejectReason.includes(CLIENT_NOT_SHORTLISTED_MARKER)
  );
}

export function buildClientNotShortlistedRejectReasons(
  feedback: string
): string[] {
  return [CLIENT_NOT_SHORTLISTED_MARKER, feedback.trim()];
}

export function stripClientNotShortlistedMarker(
  reasons: string[] | null | undefined
): string[] {
  if (!Array.isArray(reasons)) {
    return [];
  }
  return reasons.filter((r) => r && r !== CLIENT_NOT_SHORTLISTED_MARKER);
}

export function canonicalizeHiringStage(
  stage: string | undefined | null,
  rejectReason?: string[] | null
): string {
  if (!stage || stage.trim() === "") {
    return HIRING_STAGES.SOURCED;
  }
  void rejectReason;
  if (
    stage === HIRING_STAGES.REJECTED ||
    stage === HIRING_STAGES.RESUME_REJECT ||
    stage === HIRING_STAGES.SCREENING_REJECT ||
    stage === LEGACY_HIRING_STAGES.CALL_REJECT ||
    stage === LEGACY_HIRING_STAGES.NOT_SHORTLISTED
  ) {
    return HIRING_STAGES.REJECTED;
  }
  if (
    stage === LEGACY_HIRING_STAGES.INTERVIEW_Q ||
    stage === HIRING_STAGES.INTERNAL_INTERVIEW_Q ||
    stage === HIRING_STAGES.CLIENT_INTERVIEW
  ) {
    return HIRING_STAGES.INTERVIEW;
  }
  if (stage === LEGACY_HIRING_STAGES.CLIENT_PIPELINE) {
    return HIRING_STAGES.CLIENT_REVIEW;
  }
  return stage;
}


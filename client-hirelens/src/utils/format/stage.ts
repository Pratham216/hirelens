import { HIRING_STAGES as HIRING_STAGE_VALUES } from "@hirelens/contracts/hiring-stages";

export type StatusTone =
  | "brand"
  | "success"
  | "danger"
  | "warning"
  | "muted"
  | "info";

const STATUS_TONE_CLASS: Record<StatusTone, string> = {
  brand: "border border-brand-500 bg-brand-500/10 text-brand-500",
  success: "border border-success-500 bg-success-500/10 text-success-600",
  danger: "border border-danger-500 bg-danger-500/10 text-danger-600",
  warning: "border border-warning-300 bg-warning-50 text-warning-600",
  muted: "border border-border-strong bg-surface-muted text-fg-muted",
  info: "border border-info-500 bg-info-500/10 text-info-600",
};

/** Text colour for icons and accents, matching each tone's badge. */
const STATUS_TONE_TEXT: Record<StatusTone, string> = {
  brand: "text-brand-500",
  success: "text-success-600",
  danger: "text-danger-600",
  warning: "text-warning-600",
  muted: "text-fg-muted",
  info: "text-info-600",
};

/** Single source of truth for hiring-stage colours across the app. */
const STAGE_TONE: Record<string, StatusTone> = {
  Sourced: "muted",
  Joined: "info",
  Hired: "success",
  Shortlisted: "brand",
  Interview: "info",
  Maybe: "warning",
  "Did Not Pick": "warning",
  Quit: "danger",
  Rejected: "danger",
  "Not Shortlisted": "danger",
  "Resume Reject": "danger",
  "Screening Reject": "danger",
  "Offer Sent": "info",
  "Internal Interview Q": "warning",
  "Client Review": "warning",
  "Client Interview": "warning",
  "Client Pipeline": "warning",
};

const KANBAN_ROW_LAYOUT =
  "mt-0.5 inline-flex shrink-0 rounded-full border px-2 py-0.5 font-semibold text-xs";

export function getStageBadgeClass(stage: string): string {
  return STATUS_TONE_CLASS[STAGE_TONE[stage] ?? "muted"];
}

export function getStageTextClass(stage: string): string {
  return STATUS_TONE_TEXT[STAGE_TONE[stage] ?? "muted"];
}

export function getStageTone(stage: string): StatusTone {
  return STAGE_TONE[stage] ?? "muted";
}

export function getKanbanStatusBadgeClassName(stage: unknown): string {
  const tone = stage === HIRING_STAGE_VALUES.JOINED ? "info" : "danger";
  return `${KANBAN_ROW_LAYOUT} ${STATUS_TONE_CLASS[tone as StatusTone]}`;
}

export function getStatusStamp(status: string): {
  label: string;
  className: string;
} | null {
  const normalized = status.trim().toLowerCase();
  if (normalized === "active") {
    return {
      label: "ACTIVE",
      className: `${STATUS_TONE_CLASS.success} shadow-[inset_0_0_0_1px_rgba(16,185,129,0.35)]`,
    };
  }
  if (normalized === "closed") {
    return {
      label: "CLOSED",
      className: `${STATUS_TONE_CLASS.danger} shadow-[inset_0_0_0_1px_rgba(239,68,68,0.35)]`,
    };
  }
  return null;
}

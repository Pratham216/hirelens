import type { CoRecruiter } from "@/types/chat";
import type { JobDetails } from "@/types/job";

export const formatYearsMonths = (years: number): string => {
  if (years <= 0 || Number.isNaN(years)) {
    return "";
  }
  const y = Math.floor(years);
  const m = Math.round((years - y) * 12);

  const yStr = y > 0 ? `${y} year${y === 1 ? "" : "s"}` : "";
  const mStr = m > 0 ? `${m} month${m === 1 ? "" : "s"}` : "";

  if (yStr && mStr) {
    return `${yStr} ${mStr}`;
  }
  if (yStr) {
    return yStr;
  }
  if (mStr) {
    return mStr;
  }
  return "";
};

export function getTransferredNames(jobDetails: JobDetails): string {
  return Array.from(
    new Set(jobDetails.transferredTo?.map((t) => t.name).filter(Boolean) || [])
  ).join(", ");
}

function normalizeTransferIdentity(value: string | undefined): string {
  return value?.trim().toLowerCase().replace(/\s+/g, " ") ?? "";
}

function resolveTransferRefId(value: unknown): string {
  if (value == null) {
    return "";
  }
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (typeof value === "object") {
    const record = value as { _id?: unknown; id?: unknown };
    if (record._id != null) {
      return String(record._id);
    }
    if (record.id != null) {
      return String(record.id);
    }
  }
  return "";
}

export function isTransferSenderUser(
  transferredBy:
    | {
        userId?: unknown;
        email?: string;
        name?: string;
      }
    | null
    | undefined,
  currentUser: { id?: string; email?: string; name?: string } | null | undefined
): boolean {
  if (!(transferredBy && currentUser)) {
    return false;
  }

  const currentId = currentUser.id ? String(currentUser.id) : "";
  const senderId = resolveTransferRefId(transferredBy.userId);
  if (currentId && senderId && currentId === senderId) {
    return true;
  }

  const currentEmail = normalizeTransferIdentity(currentUser.email);
  const senderEmail = normalizeTransferIdentity(transferredBy.email);
  if (currentEmail && senderEmail && currentEmail === senderEmail) {
    return true;
  }

  const currentName = normalizeTransferIdentity(currentUser.name);
  const senderName = normalizeTransferIdentity(transferredBy.name);
  return Boolean(currentName && senderName && currentName === senderName);
}

export function getTransferBadgeVisibility(
  transferredTo: unknown[] | null | undefined,
  transferredBy:
    | {
        userId?: unknown;
        email?: string;
        name?: string;
      }
    | null
    | undefined,
  currentUser: { id?: string; email?: string; name?: string } | null | undefined
): { showTransferredTo: boolean; showTransferredBy: boolean } {
  const namedAsSender = isTransferSenderUser(transferredBy, currentUser);
  const hasTransferredTo = Boolean(transferredTo && transferredTo.length > 0);
  const hasTransferredBy = Boolean(transferredBy);

  if (namedAsSender || (!hasTransferredBy && hasTransferredTo)) {
    return {
      showTransferredTo: hasTransferredTo,
      showTransferredBy: false,
    };
  }

  return {
    showTransferredTo: false,
    showTransferredBy: hasTransferredBy,
  };
}

export function resolveCoRecruiterName(
  recruiter: Pick<CoRecruiter, "name" | "email"> | undefined,
  fallbackId?: string
): string {
  if (recruiter?.name?.trim()) {
    return recruiter.name.trim();
  }
  if (recruiter?.email) {
    return recruiter.email.split("@")[0] || recruiter.email;
  }
  return fallbackId?.slice(0, 8) || "Unknown";
}

export function resolveUserId(
  user: Record<string, unknown> | null | undefined
): string {
  if (!user) {
    return "";
  }
  const raw =
    (user as { id?: unknown; _id?: unknown }).id ??
    (user as { id?: unknown; _id?: unknown })._id;
  return raw == null ? "" : String(raw);
}

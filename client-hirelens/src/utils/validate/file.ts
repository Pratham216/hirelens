
export function createDummyFile(
  content: string,
  fileName = "job-description.txt"
): File {
  return new File([content || "Job description content"], fileName, {
    type: "text/plain",
  });
}

interface DateRange {
  from: string;
  to: string;
}

export function isDateRangeInvalid(
  dateRange: { from?: string; to?: string } | undefined
): boolean {
  if (!(dateRange?.from && dateRange?.to)) {
    return false;
  }
  const fromDate = new Date(dateRange.from);
  const toDate = new Date(dateRange.to);
  return fromDate > toDate;
}

export function validateDateRange(dateRange: DateRange): string | null {
  if (!(dateRange.from || dateRange.to)) {
    return null;
  }
  if (!(dateRange.from && dateRange.to)) {
    return "Please provide both from and to dates";
  }
  if (isDateRangeInvalid(dateRange)) {
    return "From date cannot be after to date";
  }
  return null;
}

export function isMenuOrSelectTarget(target: HTMLElement): boolean {
  return Boolean(
    target.closest('[role="menu"]') ||
      target.closest('[role="listbox"]') ||
      target.closest('[role="option"]') ||
      target.closest(".MuiMenu-root") ||
      target.closest(".MuiPaper-root") ||
      target.closest(".MuiPopover-root") ||
      target.closest(".MuiMenuItem-root")
  );
}

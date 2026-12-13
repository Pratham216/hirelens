export function getKanbanCardAriaLabel(
  fullName: string,
  columnId: string | undefined,
  columnIndex: number | undefined,
  columnCount: number | undefined
): string {
  const position =
    typeof columnIndex === "number" && typeof columnCount === "number"
      ? `, column ${columnIndex + 1} of ${columnCount}`
      : "";
  return `${fullName}, in ${columnId ?? "kanban"} column${position}`;
}

export function getKanbanCardClassName(isDragging: boolean): string {
  if (isDragging) {
    return "group relative flex cursor-pointer flex-col rounded-xl border bg-white p-4 transition duration-200 scale-[0.98] border-brand-300 border-dashed bg-brand-50/40 opacity-30 shadow-none";
  }
  return "group relative flex cursor-pointer flex-col rounded-xl border bg-white p-4 transition duration-200 border-border shadow-sm hover:border-brand-300 hover:shadow-md";
}

export function getKanbanScoreTitle(screeningScore: unknown): string {
  if (typeof screeningScore === "number") {
    return `AI Resume Score: ${screeningScore}/100`;
  }
  return "AI Resume Score: N/A";
}

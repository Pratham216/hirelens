
export type Align = "left" | "center" | "right";

export function getCellAlign(columnId: string, metaAlign: unknown): Align {
  if (columnId === "DateApplied") {
    return "center";
  }
  if (columnId === "HiringStage") {
    return "center";
  }
  if (metaAlign === "left" || metaAlign === "center" || metaAlign === "right") {
    return metaAlign;
  }
  return columnId === "Name" ? "left" : "center";
}

export function getAlignClass(align: Align): string {
  if (align === "left") {
    return "text-left";
  }
  if (align === "right") {
    return "text-right";
  }
  return "text-center";
}

export function getCellPaddingClass(columnId: string): string {
  if (columnId === "ApplicationNumber") {
    return "pr-4 pl-6";
  }
  if (columnId === "Name") {
    return "pr-4 pl-20";
  }
  if (columnId === "DateApplied") {
    return "pr-4 pl-0";
  }
  if (columnId === "Experience") {
    return "pr-8 pl-4";
  }
  if (columnId === "HiringStage") {
    return "px-3";
  }
  return "px-4";
}

export function getCellVerticalPaddingClass(columnId: string): string {
  if (columnId === "Experience") {
    return "pt-0 pb-3";
  }
  return "py-3";
}

export function getHeaderAlign(columnId: string, metaAlign: unknown): Align {
  if (columnId === "DateApplied") {
    return "center";
  }
  if (columnId === "Name") {
    return "center";
  }
  if (columnId === "HiringStage") {
    return "center";
  }
  if (metaAlign === "left" || metaAlign === "center" || metaAlign === "right") {
    return metaAlign;
  }
  return "center";
}

export function getHeaderPaddingClass(columnId: string): string {
  if (columnId === "ApplicationNumber") {
    return "pr-4 pl-5";
  }
  if (columnId === "Experience") {
    return "whitespace-nowrap pr-8 pl-3";
  }
  if (columnId === "HiringStage") {
    return "whitespace-nowrap px-3";
  }
  return "px-4";
}


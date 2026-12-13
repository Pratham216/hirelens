import { cn } from "@hirelens/client-utils/cn";
import type { CSSProperties, ReactNode } from "react";

export function TableHeadRow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <tr className={cn("border-border border-b bg-surface-muted/70", className)}>
      {children}
    </tr>
  );
}

export type TableHeadCellAlign = "left" | "center" | "right";

const tableHeadCellAlignClass: Record<TableHeadCellAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function TableHeadCell({
  align = "left",
  scope,
  style,
  children,
  className,
}: {
  align?: TableHeadCellAlign;
  scope?: "col" | "row" | "colgroup" | "rowgroup";
  style?: CSSProperties;
  children: ReactNode;
  className?: string;
}) {
  return (
    <th
      className={cn(
        "px-6 py-3 font-semibold text-fg-muted text-xs uppercase tracking-wide",
        tableHeadCellAlignClass[align],
        className
      )}
      scope={scope}
      style={style}
    >
      {children}
    </th>
  );
}

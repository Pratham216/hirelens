import type React from "react";

export interface DataTableToolbarProps {
  title?: React.ReactNode;
  resultCount?: React.ReactNode;
  search?: React.ReactNode;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
}

export function DataTableToolbar({
  title,
  resultCount,
  search,
  filters,
  actions,
}: DataTableToolbarProps) {
  if (!(title || resultCount || search || filters || actions)) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-2">
        {title}
        {resultCount}
        {search}
        {filters}
      </div>
      {actions ? (
        <div className="ml-auto flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

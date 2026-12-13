import { cn } from "@hirelens/client-utils/cn";
import type { CSSProperties, ReactNode } from "react";

export interface StatCardProps {
  title: string;
  value: ReactNode;
  delta?: ReactNode;
  deltaLabel?: string;
  active?: boolean;
  showTrend?: boolean;
  className?: string;
}

export function StatCard({
  title,
  value,
  delta,
  deltaLabel = "Last 7 Days:",
  active = false,
  showTrend = false,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "flex h-full min-h-20 w-full flex-col justify-between gap-3 rounded-xl bg-brand-50 px-3 py-2.5 [container-type:inline-size]",
        active && "shadow-lg ring-2 ring-signal-500 ring-inset",
        className
      )}
    >
      <h2
        className="min-w-0 overflow-hidden whitespace-nowrap font-medium text-fg leading-snug"
        style={
          {
            "--chars": `${title.length}`,
            fontSize:
              "min(1.25rem, calc((100cqw - 1.5rem) / (var(--chars) * 0.55)))",
          } as CSSProperties
        }
        title={title}
      >
        {title}
      </h2>
      <div className="mt-1 flex items-end justify-between gap-2">
        <div className="font-semibold text-3xl text-fg leading-none">
          {value}
        </div>
        {delta === undefined ? null : (
          <div className="flex shrink-0 items-center text-fg-muted text-sm">
            <span>{deltaLabel}</span>
            <span className="ml-1 font-semibold text-success-600">{delta}</span>
            {showTrend ? (
              <span
                aria-hidden="true"
                className="ml-0.5 block h-3.5 w-3.5 shrink-0 text-success-600"
              >
                <svg
                  fill="none"
                  height={14}
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  width={14}
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <title>Increase icon</title>
                  <path
                    d="M12 19V5M5 12 12 5l7 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                  />
                </svg>
              </span>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
